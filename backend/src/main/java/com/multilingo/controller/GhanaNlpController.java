package com.multilingo.controller;

import com.multilingo.service.GhanaNlpService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ghana-nlp")
public class GhanaNlpController {

    private final GhanaNlpService ghanaNlpService;

    public GhanaNlpController(GhanaNlpService ghanaNlpService) {
        this.ghanaNlpService = ghanaNlpService;
    }

    @GetMapping("/languages")
    public ResponseEntity<?> getLanguages() {
        return ResponseEntity.ok(ghanaNlpService.getSupportedLanguages());
    }

    @PostMapping("/translate")
    public ResponseEntity<?> translate(@RequestBody Map<String, String> body) {
        String text = body.get("text");
        String sourceLanguage = body.getOrDefault("sourceLanguage", "en");
        String targetLanguage = body.getOrDefault("targetLanguage", "twi");
        return ResponseEntity.ok(ghanaNlpService.translate(text, sourceLanguage, targetLanguage));
    }

    @GetMapping("/tts-speakers")
    public ResponseEntity<?> getTtsSpeakers() {
        return ResponseEntity.ok(ghanaNlpService.getTtsSpeakers());
    }
}
