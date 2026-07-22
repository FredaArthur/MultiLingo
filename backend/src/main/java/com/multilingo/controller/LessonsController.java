package com.multilingo.controller;

import com.multilingo.dto.ErrorResponse;
import com.multilingo.dto.LessonDetailResponse;
import com.multilingo.entity.Language;
import com.multilingo.entity.Lesson;
import com.multilingo.entity.SkillNode;
import com.multilingo.entity.Vocabulary;
import com.multilingo.repository.LanguageRepository;
import com.multilingo.repository.LessonRepository;
import com.multilingo.repository.SkillNodeRepository;
import com.multilingo.repository.VocabularyRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class LessonsController {

    private final LanguageRepository languageRepository;
    private final SkillNodeRepository skillNodeRepository;
    private final LessonRepository lessonRepository;
    private final VocabularyRepository vocabularyRepository;

    public LessonsController(LanguageRepository languageRepository, SkillNodeRepository skillNodeRepository,
                              LessonRepository lessonRepository, VocabularyRepository vocabularyRepository) {
        this.languageRepository = languageRepository;
        this.skillNodeRepository = skillNodeRepository;
        this.lessonRepository = lessonRepository;
        this.vocabularyRepository = vocabularyRepository;
    }

    @GetMapping("/languages")
    public List<Language> listLanguages() {
        return languageRepository.findByIsActiveTrueOrderByNameAsc();
    }

    @GetMapping("/languages/{languageCode}/skills")
    public ResponseEntity<?> listSkillNodesForLanguage(@PathVariable String languageCode) {
        Language language = languageRepository.findByCode(languageCode).orElse(null);
        if (language == null) return ResponseEntity.ok(List.of());
        return ResponseEntity.ok(skillNodeRepository.findByLanguageIdOrderByOrderIndexAsc(language.getId()));
    }

    @GetMapping("/skills/{skillNodeId}/lessons")
    public List<Lesson> listLessonsForSkillNode(@PathVariable UUID skillNodeId) {
        return lessonRepository.findBySkillNodeIdOrderByOrderIndexAsc(skillNodeId);
    }

    /** All lessons for a language across every skill node, flattened and ordered. */
    @GetMapping("/languages/{languageCode}/lessons")
    public ResponseEntity<?> listLessonsForLanguage(@PathVariable String languageCode) {
        Language language = languageRepository.findByCode(languageCode).orElse(null);
        if (language == null) return ResponseEntity.ok(List.of());

        List<SkillNode> nodes = skillNodeRepository.findByLanguageIdOrderByOrderIndexAsc(language.getId());
        List<UUID> nodeIds = nodes.stream().map(SkillNode::getId).toList();
        if (nodeIds.isEmpty()) return ResponseEntity.ok(List.of());

        return ResponseEntity.ok(lessonRepository.findBySkillNodeIdInOrderByOrderIndexAsc(nodeIds));
    }

    @GetMapping("/lessons/{lessonId}")
    public ResponseEntity<?> getLessonDetail(@PathVariable UUID lessonId) {
        Lesson lesson = lessonRepository.findById(lessonId).orElse(null);
        if (lesson == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorResponse("Lesson not found"));
        }
        List<Vocabulary> vocabulary = vocabularyRepository.findByLessonIdOrderByOrderIndexAsc(lessonId);
        return ResponseEntity.ok(new LessonDetailResponse(lesson, vocabulary));
    }

    /** All vocabulary for a language, flat — used by the word-spelling game to pick random words. */
    @GetMapping("/languages/{languageCode}/vocabulary")
    public ResponseEntity<?> listVocabularyForLanguage(@PathVariable String languageCode) {
        Language language = languageRepository.findByCode(languageCode).orElse(null);
        if (language == null) return ResponseEntity.ok(List.of());
        return ResponseEntity.ok(vocabularyRepository.findByLanguageId(language.getId()));
    }
}
