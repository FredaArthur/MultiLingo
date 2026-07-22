import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList, LanguageCode } from "../types";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen, PrimaryButton } from "../components/ui";
import { useAuth } from "../context/AuthContext";

type Props = NativeStackScreenProps<AuthStackParamList, "LanguagePicker">;

const LANGUAGES: { code: LanguageCode; flag: string; name: string; region: string }[] = [
  { code: "twi", flag: "🇬🇭", name: "Twi", region: "Ashanti Region" },
  { code: "ga", flag: "🌊", name: "Ga", region: "Greater Accra" },
  { code: "ewe", flag: "⚡", name: "Ewe", region: "Volta Region" },
  { code: "dagbani", flag: "🌿", name: "Dagbani", region: "Northern Region" },
  { code: "hausa", flag: "🏛", name: "Hausa", region: "Savannah Region" },
];

export default function LanguagePickerScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const { updateLanguage } = useAuth();
  const [selected, setSelected] = useState<LanguageCode | null>(null);
  const [saving, setSaving] = useState(false);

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

      <View style={styles.grid}>
        {LANGUAGES.map((lang) => {
          const isSelected = selected === lang.code;
          return (
            <TouchableOpacity
              key={lang.code}
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => setSelected(lang.code)}
            >
              <Text style={styles.flag}>{lang.flag}</Text>
              <Text style={styles.name}>{lang.name}</Text>
              <Text style={styles.region}>{lang.region}</Text>
            </TouchableOpacity>
          );
        })}
        <View style={[styles.card, styles.moreCard]}>
          <Text style={styles.flag}>➕</Text>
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
    paddingVertical: 18,
    alignItems: "center",
  },
  cardSelected: { backgroundColor: "rgba(212,168,67,0.12)", borderColor: colors.gold },
  moreCard: { backgroundColor: "rgba(212,168,67,0.05)", borderStyle: "dashed" },
  flag: { fontSize: 26 },
  name: { fontSize: 14, fontWeight: "600", color: colors.pearl, marginTop: 6 },
  region: { fontSize: 10, color: colors.slate, marginTop: 2 },
});
}
