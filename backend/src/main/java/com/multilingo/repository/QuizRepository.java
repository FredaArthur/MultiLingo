package com.multilingo.repository;

import com.multilingo.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface QuizRepository extends JpaRepository<Quiz, UUID> {
    Optional<Quiz> findFirstByLessonId(UUID lessonId);
}
