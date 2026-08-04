package com.multilingo.controller;

import com.multilingo.dto.NlpTranslateRequest;
import com.multilingo.dto.NlpTtsRequest;
import com.multilingo.service.GhanaNlpService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

/**
 * Server-side proxy to the Ghana NLP / Khaya AI API. All endpoints require the
 * user's JWT; the upstream API key never leaves the backend.
 */
@RestController
@RequestMapping("/api/nlp")
public class NlpController {

    private final GhanaNlpService ghanaNlpService;

    public NlpController(GhanaNlpService ghanaNlpService) {
        this.ghanaNlpService = ghanaNlpService;
    }

    @GetMapping("/languages")
    public Object listLanguages() {
        return ghanaNlpService.languages();
    }

    @PostMapping("/translate")
    public Object translate(@RequestBody NlpTranslateRequest req) {
        return ghanaNlpService.translate(req.getText(), req.getFrom(), req.getTo());
    }

    @PostMapping("/transcribe")
    public Map<String, String> transcribe(@RequestParam("file") MultipartFile file,
                                          @RequestParam("language") String language) throws IOException {
        return Map.of("transcribedText", ghanaNlpService.transcribe(file.getBytes(), language));
    }

    @GetMapping("/tts/speakers")
    public Object listSpeakers() {
        return ghanaNlpService.ttsSpeakers();
    }

    @PostMapping("/tts")
    public ResponseEntity<byte[]> synthesize(@RequestBody NlpTtsRequest req) {
        byte[] audio = ghanaNlpService.synthesize(req.getText(), req.getLanguage(), req.getSpeaker());
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("audio/mpeg"));
        return ResponseEntity.ok().headers(headers).body(audio);
    }

    @GetMapping("/tts")
    public ResponseEntity<byte[]> synthesizeGet(@RequestParam("text") String text,
                                                @RequestParam(value = "language", defaultValue = "twi") String language,
                                                @RequestParam(value = "speaker", required = false) String speaker) {
        byte[] audio = ghanaNlpService.synthesize(text, language, speaker);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("audio/mpeg"));
        return ResponseEntity.ok().headers(headers).body(audio);
    }
}
