package com.multilingo.dto;

import com.multilingo.entity.User;

/** { "user": {...} } — shape used by PATCH /users/me/language and /users/me/daily-goal. */
public class UserWrapperResponse {
    private final UserResponse user;

    public UserWrapperResponse(User u) {
        this.user = new UserResponse(u);
    }

    public UserResponse getUser() { return user; }
}
