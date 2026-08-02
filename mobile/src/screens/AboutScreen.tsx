import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen } from "../components/ui";
import { MultiLingoIcon } from "../components/MultiLingoLogo";

export default function AboutScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <Screen>
      <View style={styles.logoWrap}>
        <View style={styles.logoCircle}>
          <MultiLingoIcon width={44} />
        </View>
        <Text style={styles.title}>MultiLingo</Text>
        <Text style={styles.version}>Version 1.0.0</Text>
      </View>

      <Text style={styles.body}>
        MultiLingo helps you learn Ghanaian languages — Twi, Ga, Ewe, Dagbani, and Hausa — through
        bite-sized vocabulary lessons, quizzes, and everyday phrase translation.
      </Text>
      <Text style={styles.body}>
        Built as a student project to make Ghanaian language learning accessible, cultural, and fun.
      </Text>

      <Text style={styles.sectionLabel}>Team</Text>
      <Text style={styles.body}>Frontend & UI, Auth, Database, Content, Quiz Logic — MultiLingo Team.</Text>
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
    logoWrap: { alignItems: "center", marginBottom: 24, marginTop: 12 },
    logoCircle: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.overlayGold15,
      borderWidth: 2,
      borderColor: colors.gold,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 10,
    },
    title: { fontSize: 20, fontWeight: "700", color: colors.pearl },
    version: { fontSize: 11, color: colors.slate, marginTop: 2 },
    body: { fontSize: 13, color: colors.slate, lineHeight: 20, marginBottom: 14 },
    sectionLabel: { fontSize: 11, color: colors.gold, fontWeight: "700", marginBottom: 6, marginTop: 6 },
  });
}
