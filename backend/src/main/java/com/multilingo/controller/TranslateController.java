package com.multilingo.controller;

import com.multilingo.dto.TranslateRequest;
import com.multilingo.dto.TranslateResponse;
import com.multilingo.service.TranslationService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class TranslateController {

    private final TranslationService translationService;

    public TranslateController(TranslationService translationService) {
        this.translationService = translationService;
    }

    @PostMapping("/translate")
    public TranslateResponse translate(@RequestBody TranslateRequest req) {
        return translationService.translate(req);
    }
}
