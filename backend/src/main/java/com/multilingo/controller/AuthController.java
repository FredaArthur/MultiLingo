package com.multilingo.controller;

import com.multilingo.dto.*;
import com.multilingo.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/send-register-code")
    public MessageResponse sendRegisterCode(@Valid @RequestBody SendRegisterCodeRequest req) {
        return authService.sendRegisterCode(req);
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(req));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    /**
     * Accepts a Google ID token from the mobile app (obtained via expo-auth-session),
     * verifies it directly with Google, then finds or auto-creates the matching user
     * and returns our own JWT — same response shape as /login and /register.
     */
    @PostMapping("/google")
    public AuthResponse googleAuth(@RequestBody GoogleAuthRequest req) {
        return authService.googleAuth(req.getIdToken());
    }

    @PostMapping("/forgot-password")
    public MessageResponse forgotPassword(@RequestBody ForgotPasswordRequest req) {
        return authService.forgotPassword(req);
    }

    @PostMapping("/reset-password")
    public MessageResponse resetPassword(@Valid @RequestBody ResetPasswordRequest req) {
        return authService.resetPassword(req);
    }
}
