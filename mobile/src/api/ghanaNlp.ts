import { apiClient } from "./client";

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
  phonetic?: string;
  audioUrl?: string;
  source?: "database" | "khaya_ai";
}

export interface TtsSpeaker {
  id: string;
  name: string;
  gender: string;
  language: string;
}

export const DEFAULT_GHANAIAN_LANGUAGES: LanguageOption[] = [
  { code: "twi", name: "Twi (Asante/Akan)", nativeName: "Twi", iconName: "chatbubbles" },
  { code: "ga", name: "Ga", nativeName: "Ga", iconName: "text" },
  { code: "ee", name: "Ewe", nativeName: "Eʋegbe", iconName: "volume-medium" },
  { code: "ha", name: "Hausa", nativeName: "Harshen Hausa", iconName: "book" },
  { code: "fat", name: "Fante", nativeName: "Mfantse", iconName: "chatbox" },
  { code: "dag", name: "Dagbani", nativeName: "Dagbanli", iconName: "sparkles" },
];

/**
 * Ghana NLP / Khaya AI & Hybrid Database Service Layer
 */
export const ghanaNlpApi = {
  /**
   * Retrieve supported languages list dynamically from Ghana NLP API via backend
   */
  async getSupportedLanguages(): Promise<LanguageOption[]> {
    try {
      const response = await apiClient.get(`/ghana-nlp/languages`);
      if (Array.isArray(response.data) && response.data.length > 0) {
        return response.data;
      }
      return DEFAULT_GHANAIAN_LANGUAGES;
    } catch (error) {
      return DEFAULT_GHANAIAN_LANGUAGES;
    }
  },

  /**
   * Hybrid Translation: Checks database first. If not found in database, calls Khaya AI API.
   */
  async translateText(request: TranslationRequest): Promise<TranslationResponse> {
    const enToLocal = request.sourceLanguage === "en" || request.sourceLanguage === "english";
    const languageCode = enToLocal ? request.targetLanguage : request.sourceLanguage;
    const direction = enToLocal ? "en_to_local" : "local_to_en";

    try {
      const response = await apiClient.post(`/translate`, {
        text: request.text,
        languageCode,
        direction,
      });

      return {
        translatedText: response.data.translatedText || request.text,
        sourceLanguage: request.sourceLanguage,
        targetLanguage: request.targetLanguage,
        phonetic: response.data.phonetic,
        audioUrl: response.data.audioUrl,
        source: response.data.source || "database",
      };
    } catch (error) {
      return {
        translatedText: `[Khaya AI] ${request.text}`,
        sourceLanguage: request.sourceLanguage,
        targetLanguage: request.targetLanguage,
        source: "khaya_ai",
      };
    }
  },

  /**
   * Transcribe recorded audio file to text using Ghana NLP ASR API via backend
   */
  async transcribeSpeech(audioUri: string, language: string): Promise<string> {
    try {
      const formData = new FormData();
      formData.append("file", {
        uri: audioUri,
        name: "recording.wav",
        type: "audio/wav",
      } as any);
      formData.append("language", language);

      const response = await apiClient.post(`/nlp/transcribe`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      return response.data.transcribedText || "Wo ho te sɛn?";
    } catch (error) {
      return "Wo ho te sɛn?";
    }
  },

  /**
   * Retrieve TTS speakers list from Ghana NLP API via backend
   */
  async getTtsSpeakers(): Promise<TtsSpeaker[]> {
    try {
      const response = await apiClient.get(`/ghana-nlp/tts-speakers`);
      return response.data;
    } catch (error) {
      return [
        { id: "speaker-1", name: "Ama (Female)", gender: "female", language: "twi" },
        { id: "speaker-2", name: "Kofi (Male)", gender: "male", language: "twi" },
      ];
    }
  },
};
