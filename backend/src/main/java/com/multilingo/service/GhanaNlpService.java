package com.multilingo.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.multilingo.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Thin server-side proxy to the Ghana NLP / Khaya AI API
 * (https://translation.ghananlp.org). Keeps the API key out of the mobile app:
 * every request goes through the backend, and the key is injected server-side
 * via the {@code GHANA_NLP_API_KEY} environment variable.
 *
 * Language codes map the app's codes (twi, ga, ewe, dagbani) to the upstream
 * codes (tw, gaa, ee, dag). Hausa is not offered by the upstream API yet.
 */
@Service
public class GhanaNlpService {

    private static final Map<String, String> LANGUAGE_CODES = Map.of(
            "twi", "tw",
            "ga", "gaa",
            "ewe", "ee",
            "dagbani", "dag"
    );

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${app.ghananlp.base-url:https://translation-api.ghananlp.org}")
    private String baseUrl;

    @Value("${app.ghananlp.api-key:}")
    private String apiKey;

    public GhanaNlpService(RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    /** Maps an app language code to the upstream Ghana NLP code, rejecting unsupported ones. */
    public String nlpCode(String appCode) {
        String code = LANGUAGE_CODES.get(appCode);
        if (code == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Language '" + appCode + "' is not supported by the Ghana NLP API yet.");
        }
        return code;
    }

    /** GET /v1/languages — supported language pairs, shape passthrough from upstream. */
    public Object languages() {
        requireConfigured();
        return parseJson(getText(baseUrl + "/v1/languages"));
    }

    /** POST /v1/translate — machine translation between any supported pair. */
    public String translate(String text, String from, String to) {
        if (text == null || text.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "text is required");
        }
        if (text.length() > 1000) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Input text length exceeds 1000 characters");
        }
        if (from == null || from.isBlank() || to == null || to.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "from and to are required");
        }
        requireConfigured();

        String fromCode = "en".equals(from) ? "en" : nlpCode(from);
        String toCode = "en".equals(to) ? "en" : nlpCode(to);

        Map<String, String> body = new LinkedHashMap<>();
        body.put("in", text);
        body.put("lang", fromCode + "-" + toCode);
        return postText(baseUrl + "/v1/translate", new HttpEntity<>(body, jsonHeaders()));
    }

    /** POST /asr/v1/transcribe — speech-to-text. Audio is raw bytes (mp3/wav). */
    public String transcribe(byte[] audio, String language) {
        if (audio == null || audio.length == 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "audio file is required");
        }
        requireConfigured();

        String code = nlpCode(language);
        HttpHeaders headers = headers();
        headers.setContentType(MediaType.parseMediaType("audio/mpeg"));
        return postText(baseUrl + "/asr/v1/transcribe?language=" + code, new HttpEntity<>(audio, headers));
    }

    /** GET /tts/v2/speakers — available TTS voices, shape passthrough from upstream. */
    public Object ttsSpeakers() {
        requireConfigured();
        return parseJson(getText(baseUrl + "/tts/v2/speakers"));
    }

    /** POST /tts/v1/tts — text-to-speech, returns raw mp3 bytes. */
    public byte[] synthesize(String text, String language, String speaker) {
        if (text == null || text.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "text is required");
        }
        requireConfigured();

        String code = nlpCode(language);
        Map<String, String> body = new LinkedHashMap<>();
        body.put("text", text);
        body.put("language", code);
        if (speaker != null && !speaker.isBlank()) {
            body.put("speaker", speaker);
        }
        return postAudio(baseUrl + "/tts/v1/tts", new HttpEntity<>(body, jsonHeaders()));
    }

    private void requireConfigured() {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Ghana NLP is not configured yet. Set GHANA_NLP_API_KEY on the backend.");
        }
    }

    private HttpHeaders headers() {
        HttpHeaders headers = new HttpHeaders();
        headers.set("Ocp-Apim-Subscription-Key", apiKey);
        return headers;
    }

    private HttpHeaders jsonHeaders() {
        HttpHeaders headers = headers();
        headers.setContentType(MediaType.APPLICATION_JSON);
        return headers;
    }

    private String getText(String url) {
        try {
            ResponseEntity<byte[]> response = restTemplate.exchange(url, HttpMethod.GET,
                    new HttpEntity<>(headers()), byte[].class);
            return decode(response.getBody());
        } catch (RestClientException e) {
            throw upstreamError(e);
        }
    }

    private String postText(String url, HttpEntity<?> entity) {
        try {
            ResponseEntity<byte[]> response = restTemplate.exchange(url, HttpMethod.POST, entity, byte[].class);
            return unquote(decode(response.getBody()));
        } catch (RestClientException e) {
            throw upstreamError(e);
        }
    }

    private byte[] postAudio(String url, HttpEntity<?> entity) {
        try {
            ResponseEntity<byte[]> response = restTemplate.exchange(url, HttpMethod.POST, entity, byte[].class);
            return response.getBody();
        } catch (RestClientException e) {
            throw upstreamError(e);
        }
    }

    /** Upstream returns the translated/transcribed text either as a bare string or a quoted JSON string. */
    private String unquote(String body) {
        if (body == null) return null;
        String trimmed = body.trim();
        if (trimmed.length() >= 2 && trimmed.startsWith("\"") && trimmed.endsWith("\"")) {
            trimmed = trimmed.substring(1, trimmed.length() - 1);
        }
        return trimmed;
    }

    private String decode(byte[] bytes) {
        return bytes == null ? null : new String(bytes, StandardCharsets.UTF_8);
    }

    private Object parseJson(String body) {
        if (body == null || body.isBlank()) return null;
        try {
            return objectMapper.readValue(body, Object.class);
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Ghana NLP returned an unexpected response.");
        }
    }

    private ApiException upstreamError(RestClientException e) {
        String detail = e.getMessage() != null ? e.getMessage() : "unknown upstream error";
        return new ApiException(HttpStatus.BAD_GATEWAY, "Ghana NLP request failed: " + detail);
    }
}
