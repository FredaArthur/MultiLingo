package com.multilingo.dto;

public class SubmitQuizResponse {
    private final int score;
    private final int total;

    public SubmitQuizResponse(int score, int total) {
        this.score = score;
        this.total = total;
    }

    public int getScore() { return score; }
    public int getTotal() { return total; }
}
