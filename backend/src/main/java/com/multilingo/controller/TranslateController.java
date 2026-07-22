package com.multilingo.controller;

import com.multilingo.dto.ErrorResponse;
import com.multilingo.dto.TranslateRequest;
import com.multilingo.dto.TranslateResponse;
import com.multilingo.entity.Language;
import com.multilingo.entity.TranslationHistory;
import com.multilingo.entity.Vocabulary;
import com.multilingo.repository.LanguageRepository;
import com.multilingo.repository.TranslationHistoryRepository;
import com.multilingo.repository.VocabularyRepository;
import com.multilingo.security.CurrentUser;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/**
 * Dictionary-based lookup against the vocabulary table (word <-> translation_en).
 * Not a machine-translation model — only knows phrases already seeded in
 * vocabulary. Same behavior as the old Node translate.controller.ts.
 */
@RestController
@RequestMapping("/api")
public class TranslateController {

    private final VocabularyRepository vocabularyRepository;
    private final LanguageRepository languageRepository;
    private final TranslationHistoryRepository translationHistoryRepository;

    public TranslateController(VocabularyRepository vocabularyRepository, LanguageRepository languageRepository,
                                TranslationHistoryRepository translationHistoryRepository) {
        this.vocabularyRepository = vocabularyRepository;
        this.languageRepository = languageRepository;
        this.translationHistoryRepository = translationHistoryRepository;
    }

    @PostMapping("/translate")
    public ResponseEntity<?> translate(@RequestBody TranslateRequest req) {
        if (req.getText() == null || req.getText().isBlank() || req.getLanguageCode() == null || req.getDirection() == null) {
            return ResponseEntity.badRequest().body(new ErrorResponse("text, languageCode, and direction are required"));
        }

        Language language = languageRepository.findByCode(req.getLanguageCode()).orElse(null);
        if (language == null) {
            return ResponseEntity.ok(new TranslateResponse(null, null, "No match yet for this phrase.", null));
        }

        boolean enToLocal = "en_to_local".equals(req.getDirection());
        String needle = req.getText().trim();

        List<Vocabulary> candidates = vocabularyRepository.findByLanguageId(language.getId());
        Vocabulary match = candidates.stream()
                .filter(v -> {
                    String field = enToLocal ? v.getTranslationEn() : v.getWord();
                    return field != null && field.equalsIgnoreCase(needle);
                })
                .findFirst()
                .orElse(null);

        String translatedText = match != null ? (enToLocal ? match.getWord() : match.getTranslationEn()) : null;
        String phonetic = match != null ? match.getPhonetic() : null;
        String audioUrl = match != null ? match.getAudioUrl() : null;

        UUID currentUserId = CurrentUser.id();
        if (currentUserId != null) {
            TranslationHistory history = new TranslationHistory();
            history.setUserId(currentUserId);
            history.setSourceLanguage(enToLocal ? "en" : req.getLanguageCode());
            history.setTargetLanguage(enToLocal ? req.getLanguageCode() : "en");
            history.setSourceText(req.getText());
            history.setTranslatedText(translatedText);
            translationHistoryRepository.save(history);
        }

        if (translatedText == null) {
            return ResponseEntity.ok(new TranslateResponse(null, null, "No match yet for this phrase.", null));
        }
        return ResponseEntity.ok(new TranslateResponse(translatedText, phonetic, null, audioUrl));
    }
}
