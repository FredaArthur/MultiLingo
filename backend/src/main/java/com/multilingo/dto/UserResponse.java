package com.multilingo.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.multilingo.entity.User;

import java.time.OffsetDateTime;
import java.util.UUID;

/** Mirrors exactly the fields the Node auth.controller.ts RETURNING clause selected — no password_hash. */
public class UserResponse {
    private final UUID id;

    @JsonProperty("display_name")
    private final String displayName;

    private final String email;
    private final String role;

    @JsonProperty("selected_language")
    private final String selectedLanguage;

    @JsonProperty("daily_goal_minutes")
    private final Integer dailyGoalMinutes;

    @JsonProperty("xp_total")
    private final Integer xpTotal;

    @JsonProperty("streak_count")
    private final Integer streakCount;

    @JsonProperty("avatar_url")
    private final String avatarUrl;

    @JsonProperty("created_at")
    private final OffsetDateTime createdAt;

    public UserResponse(User u) {
        this.id = u.getId();
        this.displayName = u.getDisplayName();
        this.email = u.getEmail();
        this.role = u.getRole();
        this.selectedLanguage = u.getSelectedLanguage();
        this.dailyGoalMinutes = u.getDailyGoalMinutes();
        this.xpTotal = u.getXpTotal();
        this.streakCount = u.getStreakCount();
        this.avatarUrl = u.getAvatarUrl();
        this.createdAt = u.getCreatedAt();
    }

    public UUID getId() { return id; }
    public String getDisplayName() { return displayName; }
    public String getEmail() { return email; }
    public String getRole() { return role; }
    public String getSelectedLanguage() { return selectedLanguage; }
    public Integer getDailyGoalMinutes() { return dailyGoalMinutes; }
    public Integer getXpTotal() { return xpTotal; }
    public Integer getStreakCount() { return streakCount; }
    public String getAvatarUrl() { return avatarUrl; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
