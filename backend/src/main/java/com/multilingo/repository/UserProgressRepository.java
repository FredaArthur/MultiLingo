package com.multilingo.repository;

import com.multilingo.entity.UserProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserProgressRepository extends JpaRepository<UserProgress, UUID> {
    List<UserProgress> findByUserIdOrderByCompletedAtDesc(UUID userId);
    Optional<UserProgress> findByUserIdAndLessonId(UUID userId, UUID lessonId);
}
