package com.multilingo.repository;

import com.multilingo.entity.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface LessonRepository extends JpaRepository<Lesson, UUID> {
    List<Lesson> findBySkillNodeIdOrderByOrderIndexAsc(UUID skillNodeId);
    List<Lesson> findBySkillNodeIdInOrderByOrderIndexAsc(List<UUID> skillNodeIds);
}
