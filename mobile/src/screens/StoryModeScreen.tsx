import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen } from "../components/ui";

// Demo content — a future `stories` / `story_scenes` table can drive this per lesson.
export default function StoryModeScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  return (
    <Screen>
      <View style={styles.sceneBox}>
        <Text style={styles.sceneMeta}>Chapter 2 · Kejetia Market</Text>
        <Text style={styles.sceneText}>
          Akosua walks into the bustling Kejetia market with a fresh wad of cedis. She spots a
          trader and calls out…
        </Text>
      </View>

      <TouchableOpacity style={styles.phraseActive}>
        <Text style={styles.phraseTextActive}>"Afehyia pa!" (Good morning!)</Text>
        <Text style={styles.phraseHint}>Tap to learn this phrase</Text>
      </TouchableOpacity>

      <View style={styles.phraseInactive}>
        <Text style={styles.phraseTextInactive}>"Ɛfɛ pii!" (Very nice!) →</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerLeft}>Scene 2 of 6</Text>
        <Text style={styles.footerRight}>+25 XP earned</Text>
      </View>
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
  sceneBox: {
    backgroundColor: "rgba(26,58,143,0.3)",
    borderRadius: radius.lg,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.15)",
  },
  sceneMeta: { fontSize: 11, color: colors.slate, marginBottom: 6 },
  sceneText: { fontSize: 14, color: colors.pearl, lineHeight: 20 },
  phraseActive: {
    backgroundColor: "rgba(212,168,67,0.08)",
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.2)",
    marginBottom: 8,
  },
  phraseTextActive: { fontSize: 13, color: colors.gold },
  phraseHint: { fontSize: 10, color: colors.slate, marginTop: 3 },
  phraseInactive: {
    backgroundColor: "rgba(255,255,255,0.03)",
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  phraseTextInactive: { fontSize: 13, color: colors.slate },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
  },
  footerLeft: { fontSize: 11, color: colors.slate },
  footerRight: { fontSize: 12, color: colors.gold, fontWeight: "600" },
});
}
