package com.multilingo.dto;

public class TranslateRequest {
    private String text;
    private String languageCode;
    private String direction; // "en_to_local" | "local_to_en"

    public String getText() { return text; }
    public void setText(String text) { this.text = text; }

    public String getLanguageCode() { return languageCode; }
    public void setLanguageCode(String languageCode) { this.languageCode = languageCode; }

    public String getDirection() { return direction; }
    public void setDirection(String direction) { this.direction = direction; }
}
