import { Ionicons } from "@expo/vector-icons";
import { LanguageCode } from "../types";

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  region: string;
}

/** Static display metadata for the app's supported languages (name, icon, region). */
export const LANGUAGE_META: Record<LanguageCode, LanguageMeta> = {
  twi: { code: "twi", name: "Twi", icon: "leaf", region: "Ashanti Region" },
  ga: { code: "ga", name: "Ga", icon: "water", region: "Greater Accra" },
  ewe: { code: "ewe", name: "Ewe", icon: "flash", region: "Volta Region" },
  dagbani: { code: "dagbani", name: "Dagbani", icon: "sunny", region: "Northern Region" },
  hausa: { code: "hausa", name: "Hausa", icon: "business", region: "Savannah Region" },
};

export const LANGUAGE_LIST: LanguageMeta[] = Object.values(LANGUAGE_META);
