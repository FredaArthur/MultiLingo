package com.multilingo.dto;

import com.multilingo.entity.Lesson;
import com.multilingo.entity.Vocabulary;

import java.util.List;

public class LessonDetailResponse {
    private final Lesson lesson;
    private final List<Vocabulary> vocabulary;

    public LessonDetailResponse(Lesson lesson, List<Vocabulary> vocabulary) {
        this.lesson = lesson;
        this.vocabulary = vocabulary;
    }

    public Lesson getLesson() { return lesson; }
    public List<Vocabulary> getVocabulary() { return vocabulary; }
}
