package com.multilingo.dto;

import java.math.BigDecimal;

public class CompleteLessonRequest {
    private Integer xpEarned = 0;
    private BigDecimal accuracyScore;

    public Integer getXpEarned() { return xpEarned; }
    public void setXpEarned(Integer xpEarned) { this.xpEarned = xpEarned; }

    public BigDecimal getAccuracyScore() { return accuracyScore; }
    public void setAccuracyScore(BigDecimal accuracyScore) { this.accuracyScore = accuracyScore; }
}
