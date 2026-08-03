import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Input } from "../components/ui";
import MainLayout from "../components/MainLayout";
import { Logo } from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { ghanaNlpApi } from "../api/ghanaNlp";
import { LanguageCode } from "../types";
import { theme } from "../theme/theme";

const LANGUAGE_NAMES: Record<string, string> = {
  twi: "Twi (Akan)",
  ga: "Ga",
  ewe: "Ewe",
  dagbani: "Dagbani",
  hausa: "Hausa",
  fante: "Fante",
};

export default function TranslateScreen() {
  const { user } = useAuth();
  const languageCode = (user?.selected_language as LanguageCode) || "twi";
  const [direction, setDirection] = useState<"en_to_local" | "local_to_en">("en_to_local");
  const [input, setInput] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [phonetic, setPhonetic] = useState<string | null>(null);
  const [translationSource, setTranslationSource] = useState<"database" | "khaya_ai" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const localLangName = LANGUAGE_NAMES[languageCode] || "Ghanaian Language";
  const fromLang = direction === "en_to_local" ? "English" : localLangName;
  const toLang = direction === "en_to_local" ? localLangName : "English";

  function swap() {
    setDirection((d) => (d === "en_to_local" ? "local_to_en" : "en_to_local"));
    setResult(null);
    setPhonetic(null);
    setTranslationSource(null);
    setMessage(null);
    setInput("");
  }

  async function handleTranslate() {
    if (!input.trim()) return;
    setLoading(true);
    setMessage(null);
    try {
      const sourceLang = direction === "en_to_local" ? "en" : languageCode;
      const targetLang = direction === "en_to_local" ? languageCode : "en";

      const response = await ghanaNlpApi.translateText({
        text: input.trim(),
        sourceLanguage: sourceLang,
        targetLanguage: targetLang,
      });

      if (response.translatedText) {
        setResult(response.translatedText);
        setPhonetic(response.phonetic || null);
        setTranslationSource(response.source || "database");
      } else {
        setResult(null);
        setPhonetic(null);
        setTranslationSource(null);
        setMessage("No translation found for this phrase.");
      }
    } catch {
      setMessage("Couldn't connect to Translation Service. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <MainLayout active="Translate">
      <Screen>
        <View style={styles.topHeader}>
          <Logo size="sm" variant="default" />
          <Text style={styles.title}>Ghana NLP Translation</Text>
        </View>

        {/* Swap Bar */}
        <View style={styles.swapBar}>
          <View style={styles.langBadge}>
            <Text style={styles.langBadgeText}>{fromLang}</Text>
          </View>
          <TouchableOpacity style={styles.swapBtn} onPress={swap}>
            <Ionicons name="swap-horizontal" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
          <View style={styles.langBadge}>
            <Text style={styles.langBadgeText}>{toLang}</Text>
          </View>
        </View>

        <Input
          value={input}
          onChangeText={setInput}
          onSubmitEditing={handleTranslate}
          placeholder={`Type phrase in ${fromLang}...`}
          multiline
        />

        <View style={styles.resultBox}>
          {loading ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : result ? (
            <>
              {translationSource === "database" ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
                  <Ionicons name="server-outline" size={14} color={theme.colors.primary} />
                  <Text style={{ fontSize: 11, fontWeight: "600", color: theme.colors.primary }}>Verified Database Match</Text>
                </View>
              ) : (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
                  <Ionicons name="sparkles" size={14} color="#FFB800" />
                  <Text style={{ fontSize: 11, fontWeight: "600", color: "#FFB800" }}>Khaya AI Live Translation</Text>
                </View>
              )}
              <Text style={styles.resultText}>{result}</Text>
              {phonetic && <Text style={styles.phoneticText}>{phonetic}</Text>}
            </>
          ) : (
            <Text style={styles.placeholderText}>
              {message || "Your translation will appear here..."}
            </Text>
          )}
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionBtn, !input.trim() && styles.actionBtnDisabled]}
            onPress={handleTranslate}
            disabled={!input.trim() || loading}
          >
            <Ionicons name="language" size={18} color="#FFFFFF" />
            <Text style={styles.actionText}>
              {loading ? "Translating..." : "Translate"}
            </Text>
          </TouchableOpacity>
        </View>
      </Screen>
    </MainLayout>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    marginBottom: theme.spacing.md,
  },
  title: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.xs,
  },
  swapBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  langBadge: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.sm,
    alignItems: "center",
    elevation: 1,
  },
  langBadgeText: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  swapBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  resultBox: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    minHeight: 100,
    marginBottom: theme.spacing.md,
    justifyContent: "center",
    elevation: 1,
  },
  resultText: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textPrimary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  phoneticText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginTop: 4,
    fontStyle: "italic",
  },
  placeholderText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textMuted,
  },
  actionsRow: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    elevation: 2,
  },
  actionBtnDisabled: {
    backgroundColor: "#CBD5E1",
  },
  actionText: {
    fontSize: theme.typography.fontSize.md,
    color: "#FFFFFF",
    fontWeight: theme.typography.fontWeight.bold,
  },
});
