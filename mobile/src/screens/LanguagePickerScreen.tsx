import React, { useCallback, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { AuthStackParamList, LanguageCode } from "../types";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen, PrimaryButton } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { apiClient } from "../api/client";
import { LANGUAGE_META } from "../constants/languages";

type Props = NativeStackScreenProps<AuthStackParamList, "LanguagePicker">;

interface BackendLanguage {
  code: string;
  name: string;
  description?: string;
}

const KNOWN_CODES = Object.keys(LANGUAGE_META) as LanguageCode[];

export default function LanguagePickerScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const { updateLanguage } = useAuth();
  const [selected, setSelected] = useState<LanguageCode | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [languages, setLanguages] = useState<BackendLanguage[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<BackendLanguage[]>("/languages");
      setLanguages(res.data.filter((l) => (KNOWN_CODES as string[]).includes(l.code)));
    } catch {
      setError("Couldn't load languages. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleContinue() {
    if (!selected) return;
    setSaving(true);
    try {
      await updateLanguage(selected);
      navigation.navigate("DailyGoal", { languageCode: selected });
    } catch {
      Alert.alert("Couldn't save your language", "Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Which language?</Text>
        <Text style={styles.subtitle}>You can add more later</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.gold} style={{ marginTop: 28 }} />
      ) : error ? (
        <View style={styles.errorWrap}>
          <Text style={styles.errorText}>{error}</Text>
          <PrimaryButton title="Try again" onPress={load} style={{ marginTop: 16 }} />
        </View>
      ) : (
        <>
          <View style={styles.grid}>
            {languages.map((lang) => {
              const code = lang.code as LanguageCode;
              const meta = LANGUAGE_META[code];
              const isSelected = selected === code;
              const region = meta?.region ?? lang.description ?? "Learn this language";
              return (
                <TouchableOpacity
                  key={code}
                  style={[styles.card, isSelected && styles.cardSelected]}
                  onPress={() => setSelected(code)}
                >
                  <View style={styles.iconBox}>
                    <Ionicons name={meta?.icon ?? "language"} size={22} color={colors.gold} />
                  </View>
                  <Text style={styles.name}>{lang.name}</Text>
                  <Text style={styles.region} numberOfLines={1}>
                    {region}
                  </Text>
                </TouchableOpacity>
              );
            })}
            <View style={[styles.card, styles.moreCard]}>
              <View style={styles.iconBox}>
                <Ionicons name="add" size={22} color={colors.gold} />
              </View>
              <Text style={styles.name}>More</Text>
              <Text style={styles.region}>Coming soon</Text>
            </View>
          </View>

          <PrimaryButton
            title={saving ? "Saving..." : "Continue"}
            onPress={handleContinue}
            disabled={saving || !selected}
            style={{ marginTop: 24 }}
          />
          {saving && <ActivityIndicator color={colors.gold} style={{ marginTop: 10 }} />}
        </>
      )}
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
  header: { alignItems: "center", marginBottom: 24, marginTop: 24 },
  title: { fontSize: 22, fontWeight: "600", color: colors.pearl },
  subtitle: { fontSize: 13, color: colors.slate, marginTop: 4 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "space-between" },
  card: {
    width: "47%",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.15)",
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: "center",
  },
  cardSelected: { backgroundColor: "rgba(212,168,67,0.12)", borderColor: colors.gold },
  moreCard: { backgroundColor: "rgba(212,168,67,0.05)", borderStyle: "dashed" },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.overlayGold15,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 14, fontWeight: "600", color: colors.pearl, marginTop: 8 },
  region: { fontSize: 10, color: colors.slate, marginTop: 2, paddingHorizontal: 6 },
  errorWrap: { alignItems: "center", marginTop: 16, paddingHorizontal: 16 },
  errorText: { fontSize: 13, color: colors.slate, textAlign: "center", lineHeight: 20 },
});
}
