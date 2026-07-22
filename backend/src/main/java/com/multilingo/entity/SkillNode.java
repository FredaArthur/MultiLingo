package com.multilingo.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "skill_nodes")
public class SkillNode {

    @Id
    @GeneratedValue
    @Column(columnDefinition = "uuid", updatable = false, nullable = false)
    private UUID id;

    @JsonProperty("language_id")
    @Column(name = "language_id", nullable = false, columnDefinition = "uuid")
    private UUID languageId;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(columnDefinition = "text")
    private String description;

    @JsonProperty("order_index")
    @Column(name = "order_index", nullable = false)
    private Integer orderIndex = 0;

    @JsonProperty("unlock_threshold_xp")
    @Column(name = "unlock_threshold_xp", nullable = false)
    private Integer unlockThresholdXp = 0;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getLanguageId() { return languageId; }
    public void setLanguageId(UUID languageId) { this.languageId = languageId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getOrderIndex() { return orderIndex; }
    public void setOrderIndex(Integer orderIndex) { this.orderIndex = orderIndex; }

    public Integer getUnlockThresholdXp() { return unlockThresholdXp; }
    public void setUnlockThresholdXp(Integer unlockThresholdXp) { this.unlockThresholdXp = unlockThresholdXp; }
}
