package com.multilingo.controller;

import com.multilingo.dto.AuthResponse;
import com.multilingo.service.AuthService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AuthService authService;

    public AdminController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/dev-login")
    public AuthResponse devLogin(@RequestBody(required = false) Map<String, String> body) {
        String email = body != null ? body.get("email") : null;
        String name = body != null ? body.get("name") : null;
        return authService.devAdminLogin(email, name);
    }

    @GetMapping("/status")
    public Map<String, Object> status() {
        return Map.of(
            "status", "UP",
            "environment", "development",
            "timestamp", System.currentTimeMillis(),
            "message", "MultiLingo Admin API is active"
        );
    }
}
