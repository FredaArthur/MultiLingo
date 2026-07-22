package com.multilingo.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

/** Matches the flattened join Node's getUserProgress returns. */
public class ProgressRow {
    @JsonProperty("lesson_id")
    private final UUID lessonId;

    private final String status;

    @JsonProperty("xp_earned")
    private final Integer xpEarned;

    @JsonProperty("accuracy_score")
    private final BigDecimal accuracyScore;

    @JsonProperty("completed_at")
    private final OffsetDateTime completedAt;

    private final String title;

    @JsonProperty("language_id")
    private final UUID languageId;

    @JsonProperty("language_code")
    private final String languageCode;

    public ProgressRow(UUID lessonId, String status, Integer xpEarned, BigDecimal accuracyScore,
                        OffsetDateTime completedAt, String title, UUID languageId, String languageCode) {
        this.lessonId = lessonId;
        this.status = status;
        this.xpEarned = xpEarned;
        this.accuracyScore = accuracyScore;
        this.completedAt = completedAt;
        this.title = title;
        this.languageId = languageId;
        this.languageCode = languageCode;
    }

    public UUID getLessonId() { return lessonId; }
    public String getStatus() { return status; }
    public Integer getXpEarned() { return xpEarned; }
    public BigDecimal getAccuracyScore() { return accuracyScore; }
    public OffsetDateTime getCompletedAt() { return completedAt; }
    public String getTitle() { return title; }
    public UUID getLanguageId() { return languageId; }
    public String getLanguageCode() { return languageCode; }
}
