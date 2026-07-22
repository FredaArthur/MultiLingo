package com.multilingo.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "lessons")
public class Lesson {

    @Id
    @GeneratedValue
    @Column(columnDefinition = "uuid", updatable = false, nullable = false)
    private UUID id;

    @JsonProperty("skill_node_id")
    @Column(name = "skill_node_id", nullable = false, columnDefinition = "uuid")
    private UUID skillNodeId;

    @Column(nullable = false, length = 100)
    private String title;

    @JsonProperty("lesson_type")
    @Column(name = "lesson_type", nullable = false, length = 30)
    private String lessonType = "Vocabulary";

    @Column(nullable = false)
    private Integer difficulty = 1;

    @JsonProperty("order_index")
    @Column(name = "order_index", nullable = false)
    private Integer orderIndex = 0;

    @JsonProperty("audio_url")
    @Column(name = "audio_url", columnDefinition = "text")
    private String audioUrl;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getSkillNodeId() { return skillNodeId; }
    public void setSkillNodeId(UUID skillNodeId) { this.skillNodeId = skillNodeId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getLessonType() { return lessonType; }
    public void setLessonType(String lessonType) { this.lessonType = lessonType; }

    public Integer getDifficulty() { return difficulty; }
    public void setDifficulty(Integer difficulty) { this.difficulty = difficulty; }

    public Integer getOrderIndex() { return orderIndex; }
    public void setOrderIndex(Integer orderIndex) { this.orderIndex = orderIndex; }

    public String getAudioUrl() { return audioUrl; }
    public void setAudioUrl(String audioUrl) { this.audioUrl = audioUrl; }
}
