package com.multilingo.controller;

import com.multilingo.dto.*;
import com.multilingo.entity.PasswordResetCode;
import com.multilingo.entity.User;
import com.multilingo.repository.PasswordResetCodeRepository;
import com.multilingo.repository.UserRepository;
import com.multilingo.security.JwtService;
import com.multilingo.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final int CODE_EXPIRY_MINUTES = 15;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final PasswordResetCodeRepository passwordResetCodeRepository;
    private final EmailService emailService;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${app.google.web-client-id}")
    private String googleWebClientId;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService,
                           PasswordResetCodeRepository passwordResetCodeRepository, EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.passwordResetCodeRepository = passwordResetCodeRepository;
        this.emailService = emailService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new ErrorResponse("An account with this email already exists"));
        }

        User user = new User();
        user.setDisplayName(req.getFullName());
        user.setEmail(req.getEmail());
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        userRepository.save(user);

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        return ResponseEntity.status(HttpStatus.CREATED).body(new AuthResponse(token, user));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail()).orElse(null);
        if (user == null || !passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ErrorResponse("Invalid email or password"));
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        return ResponseEntity.ok(new AuthResponse(token, user));
    }

    /**
     * Accepts a Google ID token from the mobile app (obtained via expo-auth-session),
     * verifies it directly with Google, then finds or auto-creates the matching user
     * and returns our own JWT — same response shape as /login and /register.
     */
    @PostMapping("/google")
    public ResponseEntity<?> googleAuth(@RequestBody GoogleAuthRequest req) {
        if (req.getIdToken() == null || req.getIdToken().isBlank()) {
            return ResponseEntity.badRequest().body(new ErrorResponse("idToken is required"));
        }

        Map<String, Object> payload;
        try {
            payload = restTemplate.getForObject(
                    "https://oauth2.googleapis.com/tokeninfo?id_token=" + req.getIdToken(),
                    Map.class
            );
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new ErrorResponse("Invalid Google token"));
        }

        if (payload == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new ErrorResponse("Invalid Google token"));
        }

        String audience = String.valueOf(payload.get("aud"));
        if (!googleWebClientId.equals(audience)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new ErrorResponse("Token was not issued for this app"));
        }

        String email = String.valueOf(payload.get("email"));
        String name = payload.get("name") != null ? String.valueOf(payload.get("name")) : email;

        if (email == null || email.isBlank() || "null".equals(email)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new ErrorResponse("Google token missing email"));
        }

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            user = new User();
            user.setDisplayName(name);
            user.setEmail(email);
            // Google-authenticated accounts never log in with a password —
            // store a random, unusable hash just to satisfy the not-null column.
            String randomPlaceholder = UUID.randomUUID().toString();
            user.setPasswordHash(passwordEncoder.encode(randomPlaceholder));
            userRepository.save(user);
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        return ResponseEntity.ok(new AuthResponse(token, user));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequest req) {
        if (req.getEmail() == null || req.getEmail().isBlank()) {
            return ResponseEntity.badRequest().body(new ErrorResponse("Email is required"));
        }

        User user = userRepository.findByEmail(req.getEmail().trim()).orElse(null);
        if (user != null) {
            String code = String.format("%06d", new SecureRandom().nextInt(1_000_000));

            PasswordResetCode resetCode = new PasswordResetCode();
            resetCode.setUserId(user.getId());
            resetCode.setCode(code);
            resetCode.setExpiresAt(OffsetDateTime.now().plusMinutes(CODE_EXPIRY_MINUTES));
            passwordResetCodeRepository.save(resetCode);

            try {
                emailService.sendPasswordResetCode(user.getEmail(), code);
            } catch (Exception e) {
                // Log it — but the response to the client stays identical either way.
                System.err.println("Failed to send password reset email: " + e.getMessage());
                e.printStackTrace();
            }
        }

        // Always the same response, whether or not the account exists.
        return ResponseEntity.ok(new MessageResponse("If that email has an account, a code was sent."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest req) {
        if (req.getEmail() == null || req.getCode() == null || req.getNewPassword() == null) {
            return ResponseEntity.badRequest().body(new ErrorResponse("email, code, and newPassword are required"));
        }

        User user = userRepository.findByEmail(req.getEmail().trim()).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(new ErrorResponse("Invalid or expired code"));
        }

        PasswordResetCode resetCode = passwordResetCodeRepository
                .findFirstByUserIdAndCodeAndUsedFalseOrderByCreatedAtDesc(user.getId(), req.getCode().trim())
                .orElse(null);

        if (resetCode == null || resetCode.getExpiresAt().isBefore(OffsetDateTime.now())) {
            return ResponseEntity.badRequest().body(new ErrorResponse("Invalid or expired code"));
        }

        user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);

        resetCode.setUsed(true);
        passwordResetCodeRepository.save(resetCode);

        return ResponseEntity.ok(new MessageResponse("Password updated successfully."));
    }
}
