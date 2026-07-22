package com.multilingo.dto;

public class TranslateResponse {
    private final String translatedText;
    private final String phonetic;
    private final String message;
    private final String audioUrl;

    public TranslateResponse(String translatedText, String phonetic, String message, String audioUrl) {
        this.translatedText = translatedText;
        this.phonetic = phonetic;
        this.message = message;
        this.audioUrl = audioUrl;
    }

    public String getTranslatedText() { return translatedText; }
    public String getPhonetic() { return phonetic; }
    public String getMessage() { return message; }
    public String getAudioUrl() { return audioUrl; }
}
