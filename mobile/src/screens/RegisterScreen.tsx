import React, { useState } from "react";
import { View, Text, StyleSheet, Alert, TouchableOpacity, Platform } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../types";
import { Logo } from "../components/Logo";
import { Screen, Input, PrimaryButton, GhostButton, Divider } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { apiClient } from "../api/client";
import {
  validateFullName,
  validateEmail,
  validatePassword,
  validatePasswordMatch,
  sanitizeInput,
} from "../utils/validation";
import { theme } from "../theme/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export default function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleRegister() {
    setErrorMessage(null);

    const sanitizedName = sanitizeInput(fullName);
    const sanitizedEmail = sanitizeInput(email);

    const nameVal = validateFullName(sanitizedName);
    if (!nameVal.isValid) {
      setErrorMessage(nameVal.error || "Invalid full name.");
      return;
    }

    const emailVal = validateEmail(sanitizedEmail);
    if (!emailVal.isValid) {
      setErrorMessage(emailVal.error || "Invalid email.");
      return;
    }

    const passVal = validatePassword(password);
    if (!passVal.isValid) {
      setErrorMessage(passVal.error || "Weak password.");
      return;
    }

    const matchVal = validatePasswordMatch(password, confirmPassword);
    if (!matchVal.isValid) {
      setErrorMessage(matchVal.error || "Passwords do not match.");
      return;
    }

    async function sendCodeAndContinue() {
      setSubmitting(true);
      try {
        await apiClient.post("/auth/send-register-code", { email: sanitizedEmail });
        navigation.navigate("VerifyRegistration", {
          fullName: sanitizedName,
          email: sanitizedEmail,
          password,
        });
      } catch (err: any) {
        const apiError =
          err?.response?.data?.error ||
          "Could not send verification code. An account with this email may already exist.";
        setErrorMessage(apiError);
      } finally {
        setSubmitting(false);
      }
    }

    if (Platform.OS === "web") {
      // React Native Web doesn't support multi-button Alert.alert dialogs —
      // skip the native confirmation popup and go straight to sending the code.
      await sendCodeAndContinue();
    } else {
      Alert.alert(
        "Confirm Email Address",
        `We will send a 6-digit verification code to "${sanitizedEmail}". Please make sure you have access to this inbox.`,
        [
          { text: "Edit Email", style: "cancel" },
          { text: "Send Code & Continue", onPress: sendCodeAndContinue },
        ]
      );
    }
  }

    // Validate Password Confirmation
    const matchVal = validatePasswordMatch(password, confirmPassword);
    if (!matchVal.isValid) {
      setErrorMessage(matchVal.error || "Passwords do not match.");
      return;
    }

    // Prompt user to verify email accuracy and send verification OTP code
    Alert.alert(
      "Confirm Email Address",
      `We will send a 6-digit verification code to "${sanitizedEmail}". Please make sure you have access to this inbox.`,
      [
        { text: "Edit Email", style: "cancel" },
        {
          text: "Send Code & Continue",
          onPress: async () => {
            setSubmitting(true);
            try {
              await apiClient.post("/auth/send-register-code", { email: sanitizedEmail });
              navigation.navigate("VerifyRegistration", {
                fullName: sanitizedName,
                email: sanitizedEmail,
                password,
              });
            } catch (err: any) {
              const apiError =
                err?.response?.data?.error ||
                "Could not send verification code. An account with this email may already exist.";
              setErrorMessage(apiError);
            } finally {
              setSubmitting(false);
            }
          },
        },
      ]
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Logo size="lg" variant="default" showSubtitle={true} />
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Join 50,000+ Ghanaian language learners</Text>
      </View>

      {errorMessage && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      )}

      <Input
        placeholder="Full name"
        value={fullName}
        onChangeText={(txt) => {
          setFullName(txt);
          setErrorMessage(null);
        }}
      />
      <Input
        placeholder="Email address"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={(txt) => {
          setEmail(txt);
          setErrorMessage(null);
        }}
      />
      <Input
        placeholder="Password (min 6 characters)"
        secureTextEntry
        value={password}
        onChangeText={(txt) => {
          setPassword(txt);
          setErrorMessage(null);
        }}
      />
      <Input
        placeholder="Confirm password"
        secureTextEntry
        value={confirmPassword}
        onChangeText={(txt) => {
          setConfirmPassword(txt);
          setErrorMessage(null);
        }}
      />

      <PrimaryButton
        title={submitting ? "Creating account..." : "Create account"}
        onPress={handleRegister}
        disabled={submitting}
      />

      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text style={styles.switchText}>
          Already have an account? <Text style={styles.linkText}>Log in</Text>
        </Text>
      </TouchableOpacity>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginBottom: theme.spacing.lg,
    marginTop: theme.spacing.md,
  },
  title: {
    fontSize: theme.typography.fontSize.heading,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    textAlign: "center",
  },
  errorBanner: {
    backgroundColor: "#FEE2E2",
    borderWidth: 1,
    borderColor: "#FCA5A5",
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
  },
  errorText: {
    color: theme.colors.danger,
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.medium,
    textAlign: "center",
  },
  switchText: {
    textAlign: "center",
    marginTop: theme.spacing.lg,
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
  },
  linkText: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.bold,
  },
});
