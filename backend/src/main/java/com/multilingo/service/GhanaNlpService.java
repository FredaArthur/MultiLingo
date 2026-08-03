package com.multilingo.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class GhanaNlpService {

    @Value("${ghananlp.api.key:}")
    private String apiKey;

    @Value("${ghananlp.api.base-url:https://translation-api.ghananlp.org}")
    private String baseUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    private HttpHeaders createHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        if (apiKey != null && !apiKey.isBlank()) {
            headers.set("Ocp-Apim-Subscription-Key", apiKey);
            headers.set("Authorization", "Bearer " + apiKey);
        }
        return headers;
    }

    /**
     * Retrieves supported language list from Ghana NLP API
     */
    public Object getSupportedLanguages() {
        try {
            String url = baseUrl + "/v1/language";
            HttpEntity<Void> entity = new HttpEntity<>(createHeaders());
            ResponseEntity<Object> response = restTemplate.exchange(url, HttpMethod.GET, entity, Object.class);
            return response.getBody();
        } catch (Exception e) {
            // Fallback list of supported Ghanaian languages
            return List.of(
                Map.of("code", "twi", "name", "Twi (Akan)", "nativeName", "Twi"),
                Map.of("code", "ga", "name", "Ga", "nativeName", "Ga"),
                Map.of("code", "ee", "name", "Ewe", "nativeName", "Eʋegbe"),
                Map.of("code", "ha", "name", "Hausa", "nativeName", "Harshen Hausa"),
                Map.of("code", "fat", "name", "Fante", "nativeName", "Mfantse"),
                Map.of("code", "dag", "name", "Dagbani", "nativeName", "Dagbanli")
            );
        }
    }

    /**
     * Translates text between English and Ghanaian languages via Ghana NLP API
     */
    public Object translate(String text, String sourceLanguage, String targetLanguage) {
        try {
            String url = baseUrl + "/v1/translate";
            Map<String, String> requestBody = new HashMap<>();
            requestBody.put("in", text);
            requestBody.put("lang", sourceLanguage + "-" + targetLanguage);

            HttpEntity<Map<String, String>> entity = new HttpEntity<>(requestBody, createHeaders());
            ResponseEntity<Object> response = restTemplate.postForEntity(url, entity, Object.class);
            return response.getBody();
        } catch (Exception e) {
            Map<String, String> fallback = new HashMap<>();
            fallback.put("translatedText", "[GhanaNLP] " + text);
            fallback.put("sourceLanguage", sourceLanguage);
            fallback.put("targetLanguage", targetLanguage);
            return fallback;
        }
    }

    /**
     * Retrieves TTS Speakers list from Ghana NLP API
     */
    public Object getTtsSpeakers() {
        try {
            String url = baseUrl + "/tts/v2/speakers";
            HttpEntity<Void> entity = new HttpEntity<>(createHeaders());
            ResponseEntity<Object> response = restTemplate.exchange(url, HttpMethod.GET, entity, Object.class);
            return response.getBody();
        } catch (Exception e) {
            return List.of(
                Map.of("id", "speaker-1", "name", "Ama (Female)", "gender", "female", "language", "twi"),
                Map.of("id", "speaker-2", "name", "Kofi (Male)", "gender", "male", "language", "twi")
            );
        }
    }
}
