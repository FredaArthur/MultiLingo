package com.multilingo.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "vocabulary")
public class Vocabulary {

    @Id
    @GeneratedValue
    @Column(columnDefinition = "uuid", updatable = false, nullable = false)
    private UUID id;

    @JsonProperty("language_id")
    @Column(name = "language_id", nullable = false, columnDefinition = "uuid")
    private UUID languageId;

    @JsonProperty("lesson_id")
    @Column(name = "lesson_id", columnDefinition = "uuid")
    private UUID lessonId;

    @Column(nullable = false, length = 150)
    private String word;

    @JsonProperty("translation_en")
    @Column(name = "translation_en", nullable = false, length = 150)
    private String translationEn;

    @Column(length = 200)
    private String phonetic;

    @JsonProperty("audio_url")
    @Column(name = "audio_url", columnDefinition = "text")
    private String audioUrl;

    @Column(length = 50)
    private String category;

    @JsonProperty("cultural_note")
    @Column(name = "cultural_note", columnDefinition = "text")
    private String culturalNote;

    @JsonProperty("example_sentence")
    @Column(name = "example_sentence", columnDefinition = "text")
    private String exampleSentence;

    @JsonProperty("order_index")
    @Column(name = "order_index", nullable = false)
    private Integer orderIndex = 0;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getLanguageId() { return languageId; }
    public void setLanguageId(UUID languageId) { this.languageId = languageId; }

    public UUID getLessonId() { return lessonId; }
    public void setLessonId(UUID lessonId) { this.lessonId = lessonId; }

    public String getWord() { return word; }
    public void setWord(String word) { this.word = word; }

    public String getTranslationEn() { return translationEn; }
    public void setTranslationEn(String translationEn) { this.translationEn = translationEn; }

    public String getPhonetic() { return phonetic; }
    public void setPhonetic(String phonetic) { this.phonetic = phonetic; }

    public String getAudioUrl() { return audioUrl; }
    public void setAudioUrl(String audioUrl) { this.audioUrl = audioUrl; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getCulturalNote() { return culturalNote; }
    public void setCulturalNote(String culturalNote) { this.culturalNote = culturalNote; }

    public String getExampleSentence() { return exampleSentence; }
    public void setExampleSentence(String exampleSentence) { this.exampleSentence = exampleSentence; }

    public Integer getOrderIndex() { return orderIndex; }
    public void setOrderIndex(Integer orderIndex) { this.orderIndex = orderIndex; }
}
