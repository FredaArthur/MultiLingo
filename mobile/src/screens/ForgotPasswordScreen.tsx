import React, { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../types";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen, Input, PrimaryButton } from "../components/ui";
import { apiClient } from "../api/client";

type Props = NativeStackScreenProps<AuthStackParamList, "ForgotPassword">;

export default function ForgotPasswordScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!email.trim()) {
      Alert.alert("Missing email", "Enter the email you signed up with.");
      return;
    }
    setSubmitting(true);
    try {
      await apiClient.post("/auth/forgot-password", { email: email.trim() });
      // Deliberately generic — the backend never reveals whether the email
      // exists, so the UI shouldn't either.
      navigation.navigate("ResetPassword", { email: email.trim() });
    } catch {
      Alert.alert("Something went wrong", "Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Reset your password</Text>
        <Text style={styles.subtitle}>We'll email you a 6-digit code to confirm it's you.</Text>
      </View>

      <Input
        placeholder="Email address"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <PrimaryButton title={submitting ? "Sending..." : "Send code"} onPress={handleSubmit} disabled={submitting} />

      <Text style={styles.switchText} onPress={() => navigation.navigate("Login")}>
        Remembered it? <Text style={{ color: colors.gold }}>Back to log in</Text>
      </Text>
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
    header: { alignItems: "center", marginBottom: 24, marginTop: 24 },
    title: { fontSize: 20, fontWeight: "600", color: colors.pearl, textAlign: "center" },
    subtitle: { fontSize: 13, color: colors.slate, marginTop: 8, textAlign: "center", paddingHorizontal: 10 },
    switchText: { textAlign: "center", marginTop: 24, color: colors.slate, fontSize: 13 },
  });
}
