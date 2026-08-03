import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Screen } from "../components/ui";
import { Logo } from "../components/Logo";
import { theme } from "../theme/theme";

export default function AboutScreen() {
  return (
    <Screen>
      <View style={styles.logoWrap}>
        <Logo size="lg" variant="default" showSubtitle={true} />
        <Text style={styles.version}>Version 1.0.0 · Ghana NLP Enabled</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.body}>
          MultiLingo is an interactive language learning platform designed to make Ghanaian languages
          — Twi, Ga, Ewe, Dagbani, Hausa, and Fante — accessible, cultural, and fun.
        </Text>
        <Text style={styles.body}>
          Empowered with Ghana NLP API support for automated speech recognition, dynamic text-to-speech,
          and translation services.
        </Text>

        <Text style={styles.sectionLabel}>Mission</Text>
        <Text style={styles.body}>
          Preserving and promoting Ghanaian languages, heritage, and culture through modern mobile tech.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logoWrap: {
    alignItems: "center",
    marginBottom: theme.spacing.lg,
    marginTop: theme.spacing.md,
  },
  version: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    fontWeight: theme.typography.fontWeight.medium,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    elevation: 1,
  },
  body: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    lineHeight: 22,
    marginBottom: theme.spacing.md,
  },
  sectionLabel: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.bold,
    marginBottom: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },
});
