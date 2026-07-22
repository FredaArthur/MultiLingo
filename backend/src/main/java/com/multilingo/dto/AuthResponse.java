package com.multilingo.dto;

import com.multilingo.entity.User;

public class AuthResponse {
    private final String token;
    private final UserResponse user;

    public AuthResponse(String token, User user) {
        this.token = token;
        this.user = new UserResponse(user);
    }

    public String getToken() { return token; }
    public UserResponse getUser() { return user; }
}
