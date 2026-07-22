package com.multilingo.dto;

import com.multilingo.entity.Quiz;

import java.util.List;

public class QuizDetailResponse {
    private final Quiz quiz;
    private final List<QuizQuestionResponse> questions;

    public QuizDetailResponse(Quiz quiz, List<QuizQuestionResponse> questions) {
        this.quiz = quiz;
        this.questions = questions;
    }

    public Quiz getQuiz() { return quiz; }
    public List<QuizQuestionResponse> getQuestions() { return questions; }
}
