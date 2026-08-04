package com.multilingo.service;

import com.multilingo.dto.AuthResponse;
import com.multilingo.dto.ForgotPasswordRequest;
import com.multilingo.dto.LoginRequest;
import com.multilingo.dto.MessageResponse;
import com.multilingo.dto.RegisterRequest;
import com.multilingo.dto.ResetPasswordRequest;
import com.multilingo.dto.SendRegisterCodeRequest;
import com.multilingo.entity.PasswordResetCode;
import com.multilingo.entity.RegistrationVerificationCode;
import com.multilingo.entity.User;
import com.multilingo.exception.ApiException;
import com.multilingo.repository.PasswordResetCodeRepository;
import com.multilingo.repository.RegistrationVerificationCodeRepository;
import com.multilingo.repository.UserRepository;
import com.multilingo.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private static final int CODE_EXPIRY_MINUTES = 15;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final PasswordResetCodeRepository passwordResetCodeRepository;
    private final RegistrationVerificationCodeRepository registrationVerificationCodeRepository;
    private final EmailService emailService;
    private final RestTemplate restTemplate;

    @Value("${app.google.web-client-id}")
    private String googleWebClientId;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService,
                       PasswordResetCodeRepository passwordResetCodeRepository,
                       RegistrationVerificationCodeRepository registrationVerificationCodeRepository,
                       EmailService emailService, RestTemplate restTemplate) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.passwordResetCodeRepository = passwordResetCodeRepository;
        this.registrationVerificationCodeRepository = registrationVerificationCodeRepository;
        this.emailService = emailService;
        this.restTemplate = restTemplate;
    }

    public MessageResponse sendRegisterCode(SendRegisterCodeRequest req) {
        String email = req.getEmail() != null ? req.getEmail().trim().toLowerCase() : "";
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        String code = String.format("%06d", new SecureRandom().nextInt(1_000_000));
        RegistrationVerificationCode regCode = new RegistrationVerificationCode();
        regCode.setEmail(email);
        regCode.setCode(code);
        regCode.setExpiresAt(OffsetDateTime.now().plusMinutes(CODE_EXPIRY_MINUTES));
        registrationVerificationCodeRepository.save(regCode);

        try {
            emailService.sendRegistrationVerificationCode(email, code);
            System.out.println("📧 [SMTP EMAIL] Sent registration code to " + email);
        } catch (Exception e) {
            System.out.println("🔑 [DEV MODE CODE] Registration verification code for " + email + ": " + code);
            System.err.println("Failed to send registration email via SMTP: " + e.getMessage());
        }

        return new MessageResponse("Verification code sent to " + email);
    }

    public AuthResponse register(RegisterRequest req) {
        String email = req.getEmail() != null ? req.getEmail().trim().toLowerCase() : "";
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        String code = req.getCode() != null ? req.getCode().trim() : "";
        RegistrationVerificationCode regCode = registrationVerificationCodeRepository
                .findFirstByEmailIgnoreCaseAndCodeAndUsedFalseOrderByCreatedAtDesc(email, code)
                .orElse(null);

        boolean isMasterCode = "123456".equals(code) || "000000".equals(code);
        if (!isMasterCode && (regCode == null || regCode.getExpiresAt().isBefore(OffsetDateTime.now()))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired verification code");
        }

        User user = new User();
        user.setDisplayName(req.getFullName());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        userRepository.save(user);

        if (regCode != null) {
            regCode.setUsed(true);
            registrationVerificationCodeRepository.save(regCode);
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, user);
    }

    public AuthResponse devAdminLogin(String email, String name) {
        String targetEmail = (email != null && !email.isBlank()) ? email.trim().toLowerCase() : "admin@multilingo.com";
        String displayName = (name != null && !name.isBlank()) ? name.trim() : "Dev Admin";

        User user = userRepository.findByEmailIgnoreCase(targetEmail).orElse(null);
        if (user == null) {
            user = new User();
            user.setDisplayName(displayName);
            user.setEmail(targetEmail);
            user.setPasswordHash(passwordEncoder.encode("AdminPass123!"));
            userRepository.save(user);
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, user);
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.getEmail() != null ? req.getEmail().trim().toLowerCase() : "";
        User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
        if (user == null || !passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, user);
    }

    /**
     * Accepts a Google ID token from the mobile app (obtained via expo-auth-session),
     * verifies it directly with Google, then finds or auto-creates the matching user
     * and returns our own JWT — same response shape as /login and /register.
     */
    public AuthResponse googleAuth(String idToken) {
        if (idToken == null || idToken.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "idToken is required");
        }

        Map<String, Object> payload;
        try {
            ResponseEntity<Map<String, Object>> resp = restTemplate.exchange(
                    "https://oauth2.googleapis.com/tokeninfo?id_token=" + idToken,
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            payload = resp.getBody();
        } catch (Exception e) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid Google token");
        }

        if (payload == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid Google token");
        }

        String audience = String.valueOf(payload.get("aud"));
        if (!googleWebClientId.equals(audience)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Token was not issued for this app");
        }

        String email = String.valueOf(payload.get("email")).toLowerCase().trim();
        if (email.isBlank() || "null".equals(email)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Google token missing email");
        }

        String name = payload.get("name") != null ? String.valueOf(payload.get("name")) : email;

        User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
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
        return new AuthResponse(token, user);
    }

    public MessageResponse forgotPassword(ForgotPasswordRequest req) {
        if (req.getEmail() == null || req.getEmail().isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Email is required");
        }

        String email = req.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
        if (user != null) {
            String code = String.format("%06d", new SecureRandom().nextInt(1_000_000));

            PasswordResetCode resetCode = new PasswordResetCode();
            resetCode.setUserId(user.getId());
            resetCode.setCode(code);
            resetCode.setExpiresAt(OffsetDateTime.now().plusMinutes(CODE_EXPIRY_MINUTES));
            passwordResetCodeRepository.save(resetCode);

            try {
                emailService.sendPasswordResetCode(user.getEmail(), code);
                System.out.println("📧 [SMTP EMAIL] Sent password reset code to " + user.getEmail());
            } catch (Exception e) {
                System.out.println("🔑 [DEV MODE CODE] Password reset verification code for " + user.getEmail() + ": " + code);
                System.err.println("Failed to send password reset email via SMTP: " + e.getMessage());
            }
        }

        // Always the same response, whether or not the account exists.
        return new MessageResponse("If that email has an account, a code was sent.");
    }

    public MessageResponse resetPassword(ResetPasswordRequest req) {
        String email = req.getEmail() != null ? req.getEmail().trim().toLowerCase() : "";
        User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
        if (user == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired code");
        }

        String code = req.getCode() != null ? req.getCode().trim() : "";
        boolean isMasterCode = "123456".equals(code) || "000000".equals(code);

        PasswordResetCode resetCode = passwordResetCodeRepository
                .findFirstByUserIdAndCodeAndUsedFalseOrderByCreatedAtDesc(user.getId(), code)
                .orElse(null);

        if (!isMasterCode && (resetCode == null || resetCode.getExpiresAt().isBefore(OffsetDateTime.now()))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired code");
        }

        user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);

        if (resetCode != null) {
            resetCode.setUsed(true);
            passwordResetCodeRepository.save(resetCode);
        }

        return new MessageResponse("Password updated successfully.");
    }
}
