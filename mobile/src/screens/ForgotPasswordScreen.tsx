import React, { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../types";
import { Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen, Input, PrimaryButton } from "../components/ui";
import { apiClient } from "../api/client";
import { validateEmail, sanitizeInput } from "../utils/validation";
import { sendInstantLocalNotification } from "../utils/notifications";

type Props = NativeStackScreenProps<AuthStackParamList, "ForgotPassword">;

export default function ForgotPasswordScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    const sanitizedEmail = sanitizeInput(email);
    const emailVal = validateEmail(sanitizedEmail);

    if (!emailVal.isValid) {
      Alert.alert("Invalid Email", emailVal.error || "Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post("/auth/forgot-password", { email: sanitizedEmail });
      
      // Trigger notification
      await sendInstantLocalNotification(
        "Password Reset Sent 📧",
        `We sent a 6-digit verification code to ${sanitizedEmail}. Check your inbox!`,
        "system"
      );

      Alert.alert(
        "Check Your Email 📩",
        `A 6-digit reset code was sent to ${sanitizedEmail}. Please check your email inbox.`,
        [
          {
            text: "Proceed to Code Verification",
            onPress: () => navigation.navigate("ResetPassword", { email: sanitizedEmail }),
          },
        ]
      );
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
