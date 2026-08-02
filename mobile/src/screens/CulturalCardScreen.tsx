import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen } from "../components/ui";

// Demo content — a future `culture_cards` table/endpoint can drive this per lesson/language.
export default function CulturalCardScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  return (
    <Screen>
      <View style={styles.image}>
        <Ionicons name="musical-notes" size={34} color={colors.gold} />
      </View>
      <Text style={styles.title}>The Fontomfrom Drum</Text>
      <Text style={styles.body}>
        The fontomfrom is a royal Akan drum beaten exclusively during ceremonies of the Asantehene.
        Each rhythm carries a specific message — a language within music.
      </Text>
      <View style={styles.tagRow}>
        <View style={styles.tag}>
          <Text style={styles.tagText}>Akan Heritage</Text>
        </View>
        <View style={styles.tag}>
          <Text style={styles.tagText}>Music & Language</Text>
        </View>
      </View>
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
  image: {
    height: 140,
    borderRadius: radius.lg,
    backgroundColor: colors.royal,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: "600", color: colors.pearl, marginBottom: 8 },
  body: { fontSize: 13, color: colors.slate, lineHeight: 20 },
  tagRow: { flexDirection: "row", gap: 8, marginTop: 14, flexWrap: "wrap" },
  tag: { backgroundColor: "rgba(212,168,67,0.12)", borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 5 },
  tagText: { fontSize: 11, color: colors.gold },
});
}
