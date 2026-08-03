package com.multilingo.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;
import java.util.UUID;

/** Question shape WITHOUT correct_option — never leak the answer to the client. */
public class QuizQuestionResponse {
    private final UUID id;

    @JsonProperty("question_text")
    private final String questionText;

    @JsonProperty("order_index")
    private final Integer orderIndex;

    @JsonProperty("correct_option")
    private final String correctOption;

    private final List<String> options;

    public QuizQuestionResponse(UUID id, String questionText, Integer orderIndex, String correctOption, List<String> options) {
        this.id = id;
        this.questionText = questionText;
        this.orderIndex = orderIndex;
        this.correctOption = correctOption;
        this.options = options;
    }

    public UUID getId() { return id; }
    public String getQuestionText() { return questionText; }
    public Integer getOrderIndex() { return orderIndex; }
    public String getCorrectOption() { return correctOption; }
    public List<String> getOptions() { return options; }
}
