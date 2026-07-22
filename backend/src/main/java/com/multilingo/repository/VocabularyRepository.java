package com.multilingo.repository;

import com.multilingo.entity.Vocabulary;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface VocabularyRepository extends JpaRepository<Vocabulary, UUID> {
    List<Vocabulary> findByLessonIdOrderByOrderIndexAsc(UUID lessonId);
    List<Vocabulary> findByLanguageId(UUID languageId);
}
