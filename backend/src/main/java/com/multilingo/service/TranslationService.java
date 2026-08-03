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
import java.util.Map;
import java.util.UUID;

/**
 * Hybrid translation service:
 * 1. Checks local PostgreSQL database vocabulary table first for instant verified matches.
 * 2. If no match exists in the database, automatically falls back to Khaya AI (Ghana NLP) API.
 */
@Service
public class TranslationService {

    private final VocabularyRepository vocabularyRepository;
    private final LanguageRepository languageRepository;
    private final TranslationHistoryRepository translationHistoryRepository;
    private final GhanaNlpService ghanaNlpService;

    public TranslationService(VocabularyRepository vocabularyRepository,
                              LanguageRepository languageRepository,
                              TranslationHistoryRepository translationHistoryRepository,
                              GhanaNlpService ghanaNlpService) {
        this.vocabularyRepository = vocabularyRepository;
        this.languageRepository = languageRepository;
        this.translationHistoryRepository = translationHistoryRepository;
        this.ghanaNlpService = ghanaNlpService;
    }

    public TranslateResponse translate(TranslateRequest req) {
        if (req.getText() == null || req.getText().isBlank()
                || req.getLanguageCode() == null || req.getDirection() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "text, languageCode, and direction are required");
        }

        boolean enToLocal = "en_to_local".equals(req.getDirection());
        String needle = req.getText().trim();
        String targetLangCode = req.getLanguageCode();

        Language language = languageRepository.findByCode(targetLangCode).orElse(null);

        // Step 1: Database Lookup
        Vocabulary match = null;
        if (language != null) {
            List<Vocabulary> candidates = vocabularyRepository.findByLanguageId(language.getId());
            match = candidates.stream()
                    .filter(v -> {
                        String field = enToLocal ? v.getTranslationEn() : v.getWord();
                        return field != null && field.equalsIgnoreCase(needle);
                    })
                    .findFirst()
                    .orElse(null);
        }

        String translatedText = null;
        String phonetic = null;
        String audioUrl = null;
        String source = "database";

        if (match != null) {
            translatedText = enToLocal ? match.getWord() : match.getTranslationEn();
            phonetic = match.getPhonetic();
            audioUrl = match.getAudioUrl();
            source = "database";
        } else {
            // Step 2: Khaya AI API Fallback if not found in database
            String sourceLang = enToLocal ? "en" : targetLangCode;
            String targetLang = enToLocal ? targetLangCode : "en";

            Map<String, Object> khayaResponse = ghanaNlpService.translate(needle, sourceLang, targetLang);
            if (khayaResponse != null && khayaResponse.containsKey("translatedText")) {
                translatedText = khayaResponse.get("translatedText").toString();
                source = "khaya_ai";

                // Auto-seed newly translated word into Vocabulary database if language exists
                if (language != null && translatedText != null && !translatedText.isBlank() && !khayaResponse.containsKey("fallback")) {
                    try {
                        Vocabulary newVocab = new Vocabulary();
                        newVocab.setLanguageId(language.getId());
                        newVocab.setWord(enToLocal ? translatedText : needle);
                        newVocab.setTranslationEn(enToLocal ? needle : translatedText);
                        newVocab.setCategory("Khaya AI Auto-Translated");
                        vocabularyRepository.save(newVocab);
                    } catch (Exception ignored) {
                        // Non-critical caching error
                    }
                }
            }
        }

        // Save to Translation History
        UUID currentUserId = CurrentUser.id();
        if (currentUserId != null && translatedText != null) {
            try {
                TranslationHistory history = new TranslationHistory();
                history.setUserId(currentUserId);
                history.setSourceLanguage(enToLocal ? "en" : targetLangCode);
                history.setTargetLanguage(enToLocal ? targetLangCode : "en");
                history.setSourceText(needle);
                history.setTranslatedText(translatedText);
                translationHistoryRepository.save(history);
            } catch (Exception ignored) {
                // Non-critical history log error
            }
        }

        if (translatedText == null) {
            return new TranslateResponse(null, null, "Translation unavailable for this phrase.", null, "none");
        }

        return new TranslateResponse(translatedText, phonetic, null, audioUrl, source);
    }
}
