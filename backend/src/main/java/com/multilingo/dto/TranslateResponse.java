package com.multilingo.dto;

public class TranslateResponse {
    private final String translatedText;
    private final String phonetic;
    private final String message;
    private final String audioUrl;
    private final String source; // "database" | "khaya_ai"

    public TranslateResponse(String translatedText, String phonetic, String message, String audioUrl) {
        this(translatedText, phonetic, message, audioUrl, "database");
    }

    public TranslateResponse(String translatedText, String phonetic, String message, String audioUrl, String source) {
        this.translatedText = translatedText;
        this.phonetic = phonetic;
        this.message = message;
        this.audioUrl = audioUrl;
        this.source = source != null ? source : "database";
    }

    public String getTranslatedText() { return translatedText; }
    public String getPhonetic() { return phonetic; }
    public String getMessage() { return message; }
    public String getAudioUrl() { return audioUrl; }
    public String getSource() { return source; }
}
