package com.multilingo.dto;

/** Request body for POST /api/auth/google — just the ID token from expo-auth-session. */
public class GoogleAuthRequest {
    private String idToken;

    public String getIdToken() { return idToken; }
    public void setIdToken(String idToken) { this.idToken = idToken; }
}
