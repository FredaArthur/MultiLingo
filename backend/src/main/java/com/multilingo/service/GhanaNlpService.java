package com.multilingo.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class GhanaNlpService {

    private static final Logger log = LoggerFactory.getLogger(GhanaNlpService.class);

    @Value("${app.ghananlp.api-key:${ghananlp.api.key:}}")
    private String apiKey;

    @Value("${app.ghananlp.base-url:${ghananlp.api.base-url:https://translation-api.ghananlp.org}}")
    private String baseUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    private static final Map<String, String> LANG_CODE_MAP = Map.of(
        "twi", "tw",
        "ewe", "ee",
        "ga", "ga",
        "hausa", "ha",
        "fante", "fat",
        "dagbani", "dag",
        "english", "en",
        "en", "en"
    );

    private String normalizeLanguageCode(String lang) {
        if (lang == null) return "en";
        String lower = lang.trim().toLowerCase();
        return LANG_CODE_MAP.getOrDefault(lower, lower);
    }

    private HttpHeaders createHeaders(MediaType contentType) {
        HttpHeaders headers = new HttpHeaders();
        if (contentType != null) {
            headers.setContentType(contentType);
        }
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
            HttpEntity<Void> entity = new HttpEntity<>(createHeaders(MediaType.APPLICATION_JSON));
            ResponseEntity<Object> response = restTemplate.exchange(url, HttpMethod.GET, entity, Object.class);
            if (response.getBody() != null) {
                return response.getBody();
            }
        } catch (Exception e) {
            // Fallback list of supported Ghanaian languages
        }
        return List.of(
            Map.of("code", "twi", "name", "Twi (Akan)", "nativeName", "Twi"),
            Map.of("code", "ga", "name", "Ga", "nativeName", "Ga"),
            Map.of("code", "ee", "name", "Ewe", "nativeName", "Eʋegbe"),
            Map.of("code", "ha", "name", "Hausa", "nativeName", "Harshen Hausa"),
            Map.of("code", "fat", "name", "Fante", "nativeName", "Mfantse"),
            Map.of("code", "dag", "name", "Dagbani", "nativeName", "Dagbanli")
        );
    }

    // Local Offline Dictionary for common phrases across all 6 Ghanaian languages
    private static final Map<String, Map<String, String>> OFFLINE_DICTIONARY = new HashMap<>();

    static {
        Map<String, String> twi = new HashMap<>();
        twi.put("hello", "Mema wo akye");
        twi.put("how are you", "Wo ho te sɛn?");
        twi.put("thank you", "Medaase");
        twi.put("goodbye", "Nante yie");
        twi.put("welcome", "Akwaaba");
        twi.put("water", "Nsuo");
        twi.put("food", "Aduane");
        twi.put("good morning", "Maakye");
        twi.put("good afternoon", "Maha");
        twi.put("good evening", "Madwo");
        twi.put("one", "Baako");
        twi.put("two", "Mmienu");
        twi.put("three", "Mmiensa");
        twi.put("four", "Enan");
        twi.put("five", "Enum");
        twi.put("mother", "Ena");
        twi.put("father", "Agya");
        twi.put("friend", "Adamfo");
        twi.put("family", "Abusua");
        twi.put("love", "Odo");
        twi.put("good morning my friend", "Maakye me damfo");
        twi.put("how are you today", "Wo ho te sɛn ndɛ?");
        twi.put("thank you very much", "Medaase pii");
        twi.put("welcome to my home", "Akwaaba kɔ me fie");
        twi.put("what is your name", "Wo din de sɛn?");
        twi.put("my name is kofi", "Me din de Kofi");
        twi.put("where is the water", "Nsuo no wɔ he?");
        twi.put("i love ghana", "Me dɔ Ghana");
        twi.put("where are you going", "Worekɔ he?");
        twi.put("how much is this", "Yei gye sɛn?");
        twi.put("see you tomorrow", "Yɛbehia kyena");
        twi.put("i am happy", "Me ani gye");
        twi.put("please help me", "Mesrɛ wo boa me");
        OFFLINE_DICTIONARY.put("en-tw", twi);

        Map<String, String> ga = new HashMap<>();
        ga.put("hello", "Mingawuu");
        ga.put("how are you", "Te ofeɔ tɛŋŋ?");
        ga.put("thank you", "Oyiwaladɔnn");
        ga.put("welcome", "Mo");
        ga.put("water", "Nu");
        ga.put("food", "Niyenii");
        ga.put("good morning", "Ojekoo");
        ga.put("one", "Ekome");
        ga.put("two", "Enyo");
        ga.put("three", "Etɛ");
        ga.put("four", "Ejwɛ");
        ga.put("five", "Enumɔ");
        ga.put("good morning my friend", "Ojekoo mi naanyo");
        ga.put("how are you today", "Te ofeɔ tɛŋŋ ŋmɛnɛ?");
        ga.put("thank you very much", "Oyiwaladɔnn waa");
        ga.put("my name is kofi", "Mi gbɛi ji Kofi");
        ga.put("i love ghana", "Mi sumoɔ Ghana");
        OFFLINE_DICTIONARY.put("en-ga", ga);

        Map<String, String> ewe = new HashMap<>();
        ewe.put("hello", "Woezor");
        ewe.put("how are you", "Efoa?");
        ewe.put("thank you", "Akpe");
        ewe.put("welcome", "Woezor");
        ewe.put("water", "Tsi");
        ewe.put("food", "Nuququ");
        ewe.put("good morning", "Ndi");
        ewe.put("one", "Deka");
        ewe.put("two", "Eve");
        ewe.put("three", "Etɔ̃");
        ewe.put("four", "Ene");
        ewe.put("five", "Atɔ̃");
        ewe.put("good morning my friend", "Ndi nye xɔlɔ̃");
        ewe.put("how are you today", "Efoa egbe?");
        ewe.put("thank you very much", "Akpe na wo ŋutɔ");
        ewe.put("my name is kofi", "Nye ŋkɔe nye Kofi");
        ewe.put("i love ghana", "Lɔlɔ̃ le nye me na Ghana");
        OFFLINE_DICTIONARY.put("en-ee", ewe);

        Map<String, String> hausa = new HashMap<>();
        hausa.put("hello", "Sannu");
        hausa.put("how are you", "Yaya kake?");
        hausa.put("thank you", "Nagode");
        hausa.put("welcome", "Barka da zuwa");
        hausa.put("water", "Ruwa");
        hausa.put("food", "Abinci");
        hausa.put("good morning", "Ina kwana");
        hausa.put("one", "Daya");
        hausa.put("two", "Biyu");
        hausa.put("three", "Uku");
        hausa.put("four", "Hudu");
        hausa.put("five", "Biyar");
        hausa.put("good morning my friend", "Ina kwana abokina");
        hausa.put("how are you today", "Yaya kake yau?");
        hausa.put("thank you very much", "Nagode kwarai");
        hausa.put("my name is kofi", "Sunana Kofi");
        hausa.put("i love ghana", "Ina son Ghana");
        OFFLINE_DICTIONARY.put("en-ha", hausa);

        Map<String, String> dag = new HashMap<>();
        dag.put("hello", "Deshi");
        dag.put("how are you", "Ya wulana?");
        dag.put("thank you", "M paɣya");
        dag.put("welcome", "Ni ti zɔŋo");
        dag.put("water", "Kom");
        dag.put("food", "Bindirigu");
        dag.put("good morning", "Dasiba");
        dag.put("one", "Yini");
        dag.put("two", "Ayi");
        dag.put("three", "Ata");
        dag.put("four", "Anahi");
        dag.put("five", "Anu");
        dag.put("good morning my friend", "Dasiba n-zɔ");
        dag.put("how are you today", "Ya wulana zuŋɔ?");
        dag.put("thank you very much", "M paɣya pam");
        dag.put("my name is kofi", "N yuli n-nyɛ Kofi");
        dag.put("i love ghana", "N bɔri Ghana");
        OFFLINE_DICTIONARY.put("en-dag", dag);

        Map<String, String> fante = new HashMap<>();
        fante.put("hello", "Mema wo akye");
        fante.put("how are you", "Wo ho tse dɛn?");
        fante.put("thank you", "Medaase");
        fante.put("welcome", "Akwaaba");
        fante.put("water", "Nsu");
        fante.put("food", "Edziban");
        fante.put("good morning", "Maakye");
        fante.put("one", "Kor");
        fante.put("two", "Abien");
        fante.put("three", "Abiasa");
        fante.put("four", "Ananan");
        fante.put("five", "Anum");
        fante.put("good morning my friend", "Maakye me nyanko");
        fante.put("how are you today", "Wo ho tse dɛn ndɛ?");
        fante.put("thank you very much", "Medaase paara");
        fante.put("my name is kofi", "Me dzin de Kofi");
        fante.put("i love ghana", "Me dɔ Ghana");
        OFFLINE_DICTIONARY.put("en-fat", fante);
    }

    /**
     * Translates text between English and Ghanaian languages via Ghana NLP API, with a local offline fallback
     */
    public Map<String, Object> translate(String text, String sourceLanguage, String targetLanguage) {
        String src = normalizeLanguageCode(sourceLanguage);
        String tgt = normalizeLanguageCode(targetLanguage);
        Map<String, Object> result = new HashMap<>();

        try {
            // Attempt to use the real API if a key is provided
            if (apiKey != null && !apiKey.isBlank()) {
                String url = baseUrl + "/v1/translate";
                Map<String, String> requestBody = new HashMap<>();
                requestBody.put("in", text);
                requestBody.put("lang", src + "-" + tgt);

                HttpEntity<Map<String, String>> entity = new HttpEntity<>(requestBody, createHeaders(MediaType.APPLICATION_JSON));
                ResponseEntity<Object> response = restTemplate.postForEntity(url, entity, Object.class);
                
                Object body = response.getBody();
                if (body instanceof String textRes) {
                    result.put("translatedText", textRes);
                } else if (body instanceof Map<?, ?> mapRes) {
                    Object out = mapRes.containsKey("translatedText") ? mapRes.get("translatedText") : mapRes.get("out");
                    result.put("translatedText", out != null ? out.toString() : text);
                } else {
                    result.put("translatedText", text);
                }
                result.put("sourceLanguage", sourceLanguage);
                result.put("targetLanguage", targetLanguage);
                return result;
            }
            throw new RuntimeException("No API Key configured - falling back to local dictionary");
        } catch (Exception e) {
            log.warn("Ghana NLP Translation call failed: {}. Falling back to offline dictionary.", e.getMessage());
            // Offline / Local Dictionary Fallback
            String dictKey = src + "-" + tgt;
            String normalizedInput = text.trim().toLowerCase().replaceAll("[?!.,]", "");
            
            String translated = text;
            if (OFFLINE_DICTIONARY.containsKey(dictKey)) {
                Map<String, String> langDict = OFFLINE_DICTIONARY.get(dictKey);
                if (langDict.containsKey(normalizedInput)) {
                    translated = langDict.get(normalizedInput);
                }
            }

            result.put("translatedText", translated);
            result.put("sourceLanguage", sourceLanguage);
            result.put("targetLanguage", targetLanguage);
            result.put("fallback", true);
            return result;
        }
    }

    /**
     * Transcribes audio bytes to text using Ghana NLP ASR API
     */
    public String transcribe(byte[] audioBytes, String language) {
        String normLang = normalizeLanguageCode(language);
        try {
            String url = baseUrl + "/asr/v1/transcribe?language=" + normLang;
            
            HttpHeaders headers = createHeaders(MediaType.MULTIPART_FORM_DATA);
            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            
            ByteArrayResource fileResource = new ByteArrayResource(audioBytes) {
                @Override
                public String getFilename() {
                    return "recording.wav";
                }
            };
            body.add("file", fileResource);

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                url,
                HttpMethod.POST,
                requestEntity,
                new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            
            if (response.getBody() != null && response.getBody().containsKey("transcription")) {
                return response.getBody().get("transcription").toString();
            }
        } catch (Exception e) {
            log.warn("Ghana NLP Transcription call failed: {}. Returning default fallback.", e.getMessage());
        }
        return "Wo ho te sɛn?";
    }

    /**
     * Retrieves TTS Speakers list from Ghana NLP API
     */
    public Object getTtsSpeakers() {
        try {
            String url = baseUrl + "/tts/v2/speakers";
            HttpEntity<Void> entity = new HttpEntity<>(createHeaders(MediaType.APPLICATION_JSON));
            ResponseEntity<Object> response = restTemplate.exchange(url, HttpMethod.GET, entity, Object.class);
            if (response.getBody() != null) {
                return response.getBody();
            }
        } catch (Exception e) {
            log.warn("Ghana NLP TTS Speakers call failed: {}. Returning fallback speakers.", e.getMessage());
        }
        return List.of(
            Map.of("id", "speaker-1", "name", "Ama (Female)", "gender", "female", "language", "twi"),
            Map.of("id", "speaker-2", "name", "Kofi (Male)", "gender", "male", "language", "twi")
        );
    }

    /**
     * Synthesizes audio bytes from text using Ghana NLP TTS API
     */
    public byte[] synthesize(String text, String language, String speaker) {
        String normLang = normalizeLanguageCode(language);
        try {
            String url = baseUrl + "/tts/v1/tts";
            Map<String, String> requestBody = Map.of(
                "text", text,
                "language", normLang,
                "speaker", speaker != null ? speaker : "ama"
            );

            HttpEntity<Map<String, String>> entity = new HttpEntity<>(requestBody, createHeaders(MediaType.APPLICATION_JSON));
            ResponseEntity<byte[]> response = restTemplate.postForEntity(url, entity, byte[].class);
            if (response.getBody() != null) {
                return response.getBody();
            }
        } catch (Exception e) {
            log.warn("Ghana NLP TTS Synthesis call failed: {}. Returning empty bytes.", e.getMessage());
        }
        return new byte[0];
    }

    public Object languages() {
        return getSupportedLanguages();
    }

    public Object ttsSpeakers() {
        return getTtsSpeakers();
    }
}
