import React, { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../types";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen, Input, PrimaryButton } from "../components/ui";
import { apiClient } from "../api/client";

type Props = NativeStackScreenProps<AuthStackParamList, "ResetPassword">;

export default function ResetPasswordScreen({ route, navigation }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const { email } = route.params;
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (code.trim().length !== 6) {
      Alert.alert("Check the code", "Enter the 6-digit code we emailed you.");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Password too short", "Use at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Passwords don't match", "Double-check both password fields.");
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post("/auth/reset-password", { email, code: code.trim(), newPassword });
      Alert.alert("Password updated", "You can now log in with your new password.", [
        { text: "Log in", onPress: () => navigation.navigate("Login") },
      ]);
    } catch (err: any) {
      Alert.alert("Couldn't reset password", err?.response?.data?.error || "That code may be wrong or expired.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Enter your code</Text>
        <Text style={styles.subtitle}>We sent a 6-digit code to {email}. It expires in 15 minutes.</Text>
      </View>

      <Input
        placeholder="6-digit code"
        keyboardType="number-pad"
        maxLength={6}
        value={code}
        onChangeText={setCode}
      />
      <Input placeholder="New password" secureTextEntry value={newPassword} onChangeText={setNewPassword} />
      <Input placeholder="Confirm new password" secureTextEntry value={confirmPassword} onChangeText={setConfirmPassword} />

      <PrimaryButton title={submitting ? "Resetting..." : "Reset password"} onPress={handleSubmit} disabled={submitting} />

      <Text style={styles.switchText} onPress={() => navigation.navigate("ForgotPassword")}>
        Didn't get a code? <Text style={{ color: colors.gold }}>Try again</Text>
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
