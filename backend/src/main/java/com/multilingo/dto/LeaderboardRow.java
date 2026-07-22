package com.multilingo.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.UUID;

public class LeaderboardRow {
    private final UUID id;

    @JsonProperty("display_name")
    private final String displayName;

    @JsonProperty("xp_total")
    private final Integer xpTotal;

    @JsonProperty("streak_count")
    private final Integer streakCount;

    private final long rank;

    public LeaderboardRow(UUID id, String displayName, Integer xpTotal, Integer streakCount, long rank) {
        this.id = id;
        this.displayName = displayName;
        this.xpTotal = xpTotal;
        this.streakCount = streakCount;
        this.rank = rank;
    }

    public UUID getId() { return id; }
    public String getDisplayName() { return displayName; }
    public Integer getXpTotal() { return xpTotal; }
    public Integer getStreakCount() { return streakCount; }
    public long getRank() { return rank; }
}
