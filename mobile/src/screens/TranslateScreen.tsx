import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen, Input } from "../components/ui";
import MainLayout from "../components/MainLayout";
import { useAuth } from "../context/AuthContext";
import { apiClient } from "../api/client";
import { LanguageCode } from "../types";

const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  twi: "Twi",
  ga: "Ga",
  ewe: "Ewe",
  dagbani: "Dagbani",
  hausa: "Hausa",
};

export default function TranslateScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const languageCode = (user?.selected_language as LanguageCode) || "twi";
  const [direction, setDirection] = useState<"en_to_local" | "local_to_en">("en_to_local");
  const [input, setInput] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [phonetic, setPhonetic] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fromLang = direction === "en_to_local" ? "English" : LANGUAGE_NAMES[languageCode];
  const toLang = direction === "en_to_local" ? LANGUAGE_NAMES[languageCode] : "English";

  function swap() {
    setDirection((d) => (d === "en_to_local" ? "local_to_en" : "en_to_local"));
    setResult(null);
    setMessage(null);
    setInput("");
  }

  async function translate() {
    if (!input.trim()) return;
    setLoading(true);
    setMessage(null);
    try {
      const { data } = await apiClient.post("/translate", {
        text: input.trim(),
        languageCode,
        direction,
      });
      if (data.translatedText) {
        setResult(data.translatedText);
        setPhonetic(data.phonetic);
      } else {
        setResult(null);
        setMessage(data.message || "No match yet for this phrase.");
      }
    } catch {
      setMessage("Couldn't reach the translator — check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <MainLayout active="Translate">
      <Screen>
        <View style={styles.swapBar}>
          <View style={styles.langBadge}>
            <Text style={styles.langBadgeText}>{fromLang}</Text>
          </View>
          <TouchableOpacity style={styles.swapBtn} onPress={swap}>
            <Text style={{ color: colors.gold }}>⇄</Text>
          </TouchableOpacity>
          <View style={styles.langBadge}>
            <Text style={styles.langBadgeText}>{toLang}</Text>
          </View>
        </View>

        <Input value={input} onChangeText={setInput} onSubmitEditing={translate} placeholder="Type a phrase..." multiline />

        <View style={styles.resultBox}>
          {loading ? (
            <ActivityIndicator color={colors.gold} />
          ) : result ? (
            <>
              <Text style={styles.resultText}>{result}</Text>
              {phonetic && <Text style={styles.phoneticText}>{phonetic}</Text>}
            </>
          ) : (
            <Text style={styles.placeholderText}>{message || "Your translation will appear here."}</Text>
          )}
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={translate}>
            <Text style={styles.actionText}>Translate</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    </MainLayout>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
    swapBar: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
    langBadge: {
      flex: 1,
      backgroundColor: colors.overlayWhite08,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.sm,
      paddingVertical: 8,
      alignItems: "center",
    },
    langBadgeText: { fontSize: 12, fontWeight: "600", color: colors.pearl },
    swapBtn: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.overlayGold15,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      alignItems: "center",
      justifyContent: "center",
    },
    resultBox: {
      backgroundColor: colors.overlayWhite05,
      borderWidth: 1,
      borderColor: colors.overlayWhite08,
      borderRadius: radius.lg,
      padding: 14,
      minHeight: 60,
      marginBottom: 14,
      justifyContent: "center",
    },
    resultText: { fontSize: 15, color: colors.pearl },
    phoneticText: { fontSize: 12, color: colors.slate, marginTop: 4, fontStyle: "italic" },
    placeholderText: { fontSize: 13, color: colors.slate },
    actionsRow: { flexDirection: "row", gap: 8 },
    actionBtn: {
      flex: 1,
      backgroundColor: colors.overlayGold10,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.sm,
      paddingVertical: 10,
      alignItems: "center",
    },
    actionBtnDisabled: { opacity: 0.4 },
    actionText: { fontSize: 11, color: colors.gold, fontWeight: "600" },
  });
}
