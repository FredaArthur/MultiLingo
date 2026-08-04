import React, { useState } from "react";
import { View, Text, StyleSheet, Alert, TouchableOpacity, Linking } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { AuthStackParamList } from "../types";
import { Palette } from "../theme/theme";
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

  function handleOpenMailApp() {
    Linking.openURL("mailto:").catch(() => {
      Alert.alert("Open Email", "Please open your email application to check for the 6-digit code.");
    });
  }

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
      Alert.alert("Password updated 🎉", "You can now log in with your new password.", [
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
        <Text style={styles.title}>Enter Verification Code</Text>
        <Text style={styles.subtitle}>We sent a 6-digit verification code to <Text style={{ fontWeight: "700", color: colors.textPrimary }}>{email}</Text>. Code expires in 15 minutes.</Text>
      </View>

      {/* Open Mail Inbox Action Banner */}
      <TouchableOpacity style={styles.mailBanner} onPress={handleOpenMailApp}>
        <Ionicons name="mail-open" size={24} color="#2563EB" />
        <View style={{ flex: 1 }}>
          <Text style={styles.mailBannerTitle}>Check Your Email Inbox</Text>
          <Text style={styles.mailBannerSubtitle}>Tap here to open your mail app & retrieve your 6-digit code</Text>
        </View>
        <Ionicons name="open-outline" size={18} color="#2563EB" />
      </TouchableOpacity>

      <Input
        placeholder="6-digit verification code"
        keyboardType="number-pad"
        maxLength={6}
        value={code}
        onChangeText={setCode}
      />
      <Input placeholder="New password" secureTextEntry value={newPassword} onChangeText={setNewPassword} />
      <Input placeholder="Confirm new password" secureTextEntry value={confirmPassword} onChangeText={setConfirmPassword} />

      <PrimaryButton title={submitting ? "Resetting..." : "Reset Password & Log In"} onPress={handleSubmit} disabled={submitting} />

      <Text style={styles.switchText} onPress={() => navigation.navigate("ForgotPassword")}>
        Didn't get a code? <Text style={{ color: colors.gold }}>Resend email</Text>
      </Text>
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
    header: { alignItems: "center", marginBottom: 16, marginTop: 16 },
    title: { fontSize: 20, fontWeight: "600", color: colors.pearl, textAlign: "center" },
    subtitle: { fontSize: 13, color: colors.slate, marginTop: 8, textAlign: "center", paddingHorizontal: 10, lineHeight: 18 },
    mailBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: "#EFF6FF",
      borderWidth: 1,
      borderColor: "#BFDBFE",
      borderRadius: 12,
      padding: 14,
      marginBottom: 20,
    },
    mailBannerTitle: { fontSize: 14, fontWeight: "700", color: "#1D4ED8" },
    mailBannerSubtitle: { fontSize: 11, color: "#2563EB", marginTop: 2 },
    switchText: { textAlign: "center", marginTop: 24, color: colors.slate, fontSize: 13 },
  });
}
