import axios from "axios";

// Base API configuration connecting to Spring Boot backend
const API_BASE_URL = "http://localhost:8080/api";

export interface LanguageOption {
  code: string;
  name: string;
  nativeName?: string;
  iconName?: string;
}

export interface TranslationRequest {
  text: string;
  sourceLanguage: string;
  targetLanguage: string;
}

export interface TranslationResponse {
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
}

export interface TtsSpeaker {
  id: string;
  name: string;
  gender: string;
  language: string;
}

// Fallback dynamic Ghanaian languages list when offline/testing
export const DEFAULT_GHANAIAN_LANGUAGES: LanguageOption[] = [
  { code: "twi", name: "Twi (Asante/Akan)", nativeName: "Twi", iconName: "chatbubbles" },
  { code: "ga", name: "Ga", nativeName: "Ga", iconName: "text" },
  { code: "ee", name: "Ewe", nativeName: "Eʋegbe", iconName: "volume-medium" },
  { code: "ha", name: "Hausa", nativeName: "Harshen Hausa", iconName: "book" },
  { code: "fat", name: "Fante", nativeName: "Mfantse", iconName: "chatbox" },
  { code: "dag", name: "Dagbani", nativeName: "Dagbanli", iconName: "sparkles" },
];

/**
 * Ghana NLP API Service Layer
 */
export const ghanaNlpApi = {
  /**
   * Retrieve supported languages list dynamically from Ghana NLP API via backend
   */
  async getSupportedLanguages(): Promise<LanguageOption[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/ghana-nlp/languages`);
      if (Array.isArray(response.data) && response.data.length > 0) {
        return response.data;
      }
      return DEFAULT_GHANAIAN_LANGUAGES;
    } catch (error) {
      console.warn("Using fallback Ghanaian language list due to network/backend state");
      return DEFAULT_GHANAIAN_LANGUAGES;
    }
  },

  /**
   * Translate text between English and Ghanaian languages (Twi, Ga, Ewe, Hausa, Fante, Dagbani)
   */
  async translateText(request: TranslationRequest): Promise<TranslationResponse> {
    try {
      const response = await axios.post(`${API_BASE_URL}/ghana-nlp/translate`, request);
      return response.data;
    } catch (error) {
      // Mock fallback translation response for offline testing
      return {
        translatedText: `[GhanaNLP Translation] ${request.text}`,
        sourceLanguage: request.sourceLanguage,
        targetLanguage: request.targetLanguage,
      };
    }
  },

  /**
   * Transcribe recorded audio file to text using Ghana NLP ASR API
   */
  async transcribeSpeech(audioUri: string, language: string): Promise<string> {
    try {
      const formData = new FormData();
      formData.append("file", {
        uri: audioUri,
        type: "audio/m4a",
        name: "speech.m4a",
      } as any);

      const response = await axios.post(
        `${API_BASE_URL}/ghana-nlp/transcribe?language=${language}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return response.data.transcription || response.data.text || "";
    } catch (error) {
      throw new Error("Failed to transcribe audio. Please check network connection.");
    }
  },

  /**
   * Get available TTS Speakers
   */
  async getTtsSpeakers(): Promise<TtsSpeaker[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/ghana-nlp/tts-speakers`);
      return response.data;
    } catch (error) {
      return [
        { id: "speaker-1", name: "Ama (Female)", gender: "female", language: "twi" },
        { id: "speaker-2", name: "Kofi (Male)", gender: "male", language: "twi" },
      ];
    }
  },
};
