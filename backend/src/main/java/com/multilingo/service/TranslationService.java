package com.multilingo.service;

import com.multilingo.dto.TranslateRequest;
import com.multilingo.dto.TranslateResponse;
import com.multilingo.entity.Language;
import com.multilingo.entity.TranslationHistory;
import com.multilingo.entity.Vocabulary;
import com.multilingo.exception.ApiException;
import com.multilingo.repository.LanguageRepository;
import com.multilingo.repository.TranslationHistoryRepository;
import com.multilingo.repository.VocabularyRepository;
import com.multilingo.security.CurrentUser;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

/**
 * Dictionary-based lookup against the vocabulary table (word <-> translation_en).
 * Not a machine-translation model — only knows phrases already seeded in
 * vocabulary. Same behavior as the old Node translate.controller.ts.
 */
@Service
public class TranslationService {

    private static final String NO_MATCH_MESSAGE = "No match yet for this phrase.";

    private final VocabularyRepository vocabularyRepository;
    private final LanguageRepository languageRepository;
    private final TranslationHistoryRepository translationHistoryRepository;

    public TranslationService(VocabularyRepository vocabularyRepository, LanguageRepository languageRepository,
                              TranslationHistoryRepository translationHistoryRepository) {
        this.vocabularyRepository = vocabularyRepository;
        this.languageRepository = languageRepository;
        this.translationHistoryRepository = translationHistoryRepository;
    }

    public TranslateResponse translate(TranslateRequest req) {
        if (req.getText() == null || req.getText().isBlank()
                || req.getLanguageCode() == null || req.getDirection() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "text, languageCode, and direction are required");
        }

        Language language = languageRepository.findByCode(req.getLanguageCode()).orElse(null);
        if (language == null) {
            return new TranslateResponse(null, null, NO_MATCH_MESSAGE, null);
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
            return new TranslateResponse(null, null, NO_MATCH_MESSAGE, null);
        }
        return new TranslateResponse(translatedText, phonetic, null, audioUrl);
    }
}
