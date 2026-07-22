package com.multilingo.controller;

import com.multilingo.dto.ErrorResponse;
import com.multilingo.dto.SavePhraseRequest;
import com.multilingo.entity.SavedPhrase;
import com.multilingo.repository.SavedPhraseRepository;
import com.multilingo.security.CurrentUser;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/phrasebook")
public class PhrasebookController {

    private final SavedPhraseRepository savedPhraseRepository;

    public PhrasebookController(SavedPhraseRepository savedPhraseRepository) {
        this.savedPhraseRepository = savedPhraseRepository;
    }

    @GetMapping
    public List<SavedPhrase> list() {
        return savedPhraseRepository.findByUserIdOrderByCreatedAtDesc(CurrentUser.id());
    }

    @PostMapping
    public ResponseEntity<?> save(@RequestBody SavePhraseRequest req) {
        if (req.getSourceText() == null || req.getTranslatedText() == null || req.getLanguageCode() == null) {
            return ResponseEntity.badRequest().body(new ErrorResponse("languageCode, sourceText, and translatedText are required"));
        }

        SavedPhrase phrase = new SavedPhrase();
        phrase.setUserId(CurrentUser.id());
        phrase.setLanguageCode(req.getLanguageCode());
        phrase.setSourceText(req.getSourceText());
        phrase.setTranslatedText(req.getTranslatedText());
        phrase.setPhonetic(req.getPhonetic());
        savedPhraseRepository.save(phrase);

        return ResponseEntity.ok(phrase);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable java.util.UUID id) {
        savedPhraseRepository.findById(id).ifPresent(p -> {
            if (p.getUserId().equals(CurrentUser.id())) {
                savedPhraseRepository.delete(p);
            }
        });
        return ResponseEntity.noContent().build();
    }
}
