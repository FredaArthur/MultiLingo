import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../types";
import { Logo } from "../components/Logo";
import { theme } from "../theme/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Splash">;

const LANGS = ["Twi", "Ga", "Ewe", "Dagbani", "Hausa", "Fante"];

export default function SplashScreen({ navigation }: Props) {
  useEffect(() => {
    const t = setTimeout(() => navigation.replace("Login"), 3000);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Logo size="xl" variant="white-text" showSubtitle={true} />
      </View>

      <Text style={styles.appSub}>Empowering Ghanaian Language & Culture</Text>

      <View style={styles.pillRow}>
        {LANGS.map((l) => (
          <View key={l} style={styles.pill}>
            <Text style={styles.pillText}>{l}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing.lg,
  },
  logoContainer: {
    marginBottom: theme.spacing.xl,
  },
  appSub: {
    fontSize: 13,
    color: "#E2E8F0",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: theme.spacing.xl,
    fontWeight: "500",
    textAlign: "center",
  },
  pillRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  pill: {
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillText: {
    fontSize: 12,
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
