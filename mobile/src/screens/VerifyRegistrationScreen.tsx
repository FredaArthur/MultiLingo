import React, { useState } from "react";
import { View, Text, StyleSheet, Alert, TouchableOpacity, Linking } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { AuthStackParamList } from "../types";
import { Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen, Input, PrimaryButton } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { apiClient } from "../api/client";

type Props = NativeStackScreenProps<AuthStackParamList, "VerifyRegistration">;

export default function VerifyRegistrationScreen({ route, navigation }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const { register } = useAuth();
  const { fullName, email, password } = route.params;

  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  function handleOpenMailApp() {
    Linking.openURL("mailto:").catch(() => {
      Alert.alert("Open Email", "Please open your email app to check for your 6-digit verification code.");
    });
  }

  async function handleVerify() {
    if (code.trim().length !== 6) {
      Alert.alert("Check the code", "Please enter the 6-digit verification code sent to your email.");
      return;
    }

    setSubmitting(true);
    try {
      await register(fullName, email, password, code.trim());
      navigation.replace("LanguagePicker");
    } catch (err: any) {
      const apiError = err?.response?.data?.error || "Invalid or expired verification code. Please try again.";
      Alert.alert("Verification Failed", apiError);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendCode() {
    setResending(true);
    try {
      await apiClient.post("/auth/send-register-code", { email });
      Alert.alert("Code Resent 📩", `A new 6-digit code has been sent to ${email}.`);
    } catch (err: any) {
      const apiError = err?.response?.data?.error || "Could not resend verification code. Please try again.";
      Alert.alert("Resend Failed", apiError);
    } finally {
      setResending(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Verify Your Email</Text>
        <Text style={styles.subtitle}>
          We sent a 6-digit verification code to{" "}
          <Text style={{ fontWeight: "700", color: colors.textPrimary }}>{email}</Text>.
          Please check your inbox.
        </Text>
      </View>

      <TouchableOpacity style={styles.mailBanner} onPress={handleOpenMailApp}>
        <Ionicons name="mail-open" size={24} color="#2563EB" />
        <View style={{ flex: 1 }}>
          <Text style={styles.mailBannerTitle}>Check Your Email Inbox</Text>
          <Text style={styles.mailBannerSubtitle}>Tap to open mail app & find your 6-digit code</Text>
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

      <PrimaryButton
        title={submitting ? "Verifying & Creating..." : "Verify & Complete Signup"}
        onPress={handleVerify}
        disabled={submitting}
      />

      <TouchableOpacity onPress={handleResendCode} disabled={resending}>
        <Text style={styles.switchText}>
          Didn't get a code? <Text style={{ color: colors.gold, fontWeight: "700" }}>{resending ? "Resending..." : "Resend code"}</Text>
        </Text>
      </TouchableOpacity>
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
    header: { alignItems: "center", marginBottom: 16, marginTop: 16 },
    title: { fontSize: 22, fontWeight: "700", color: colors.pearl, textAlign: "center" },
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
