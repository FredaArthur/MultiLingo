package com.multilingo.security;

import org.springframework.security.core.context.SecurityContextHolder;

import java.util.UUID;

/** Reads the authenticated user's UUID set by JwtAuthFilter — equivalent to req.user.id in Node. */
public class CurrentUser {
    public static UUID id() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return (UUID) principal;
    }
}
