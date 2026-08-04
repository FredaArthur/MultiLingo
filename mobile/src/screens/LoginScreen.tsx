import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Alert, TouchableOpacity } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import { AuthStackParamList } from "../types";
import { Logo } from "../components/Logo";
import { Screen, Input, PrimaryButton, GhostButton, Divider } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { validateEmail, validatePassword, sanitizeInput } from "../utils/validation";
import { theme } from "../theme/theme";

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_WEB_CLIENT_ID = "144534655616-slc486ameva765nqr3r943ispb631qnl.apps.googleusercontent.com";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const { login, loginWithGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: GOOGLE_WEB_CLIENT_ID,
  });

  useEffect(() => {
    if (response?.type === "success") {
      const idToken = response.params.id_token;
      setGoogleSubmitting(true);
      loginWithGoogle(idToken)
        .catch((err: any) => {
          Alert.alert("Google sign-in failed", err?.response?.data?.error || "Please try again.");
        })
        .finally(() => setGoogleSubmitting(false));
    } else if (response?.type === "error") {
      Alert.alert("Google sign-in failed", "Please try again.");
    }
  }, [response]);

  async function handleLogin() {
    setErrorMessage(null);
    const sanitizedEmail = sanitizeInput(email).toLowerCase();

    // Form Validation
    const emailVal = validateEmail(sanitizedEmail);
    if (!emailVal.isValid) {
      setErrorMessage(emailVal.error || "Invalid email format.");
      return;
    }

    if (!password) {
      setErrorMessage("Password is required.");
      return;
    }

    setSubmitting(true);
    try {
      await login(sanitizedEmail, password);
    } catch (err: any) {
      const apiError = err?.response?.data?.error || "Invalid email or password. Please check your credentials.";
      setErrorMessage(apiError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Logo size="lg" variant="default" showSubtitle={true} />
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to continue your language learning journey</Text>
      </View>

      {errorMessage && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      )}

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
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={(txt) => {
          setPassword(txt);
          setErrorMessage(null);
        }}
      />

      <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")}>
        <Text style={styles.forgot}>Forgot password?</Text>
      </TouchableOpacity>

      <PrimaryButton
        title={submitting ? "Signing in..." : "Sign in"}
        onPress={handleLogin}
        disabled={submitting}
      />

      <Divider />

      <GhostButton
        title={googleSubmitting ? "Signing in..." : "Continue with Google"}
        onPress={() => promptAsync()}
        disabled={!request || googleSubmitting}
      />

      <TouchableOpacity onPress={() => navigation.navigate("Register")}>
        <Text style={styles.switchText}>
          Don't have an account? <Text style={styles.linkText}>Sign up</Text>
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("AdminPanel" as any)} style={{ marginTop: 16, alignItems: "center" }}>
        <Text style={{ fontSize: 12, color: theme.colors.gold, fontWeight: "600" }}>
          🛠️ Developer & Admin Tools
        </Text>
      </TouchableOpacity>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginBottom: theme.spacing.lg,
    marginTop: theme.spacing.lg,
  },
  title: {
    fontSize: theme.typography.fontSize.heading,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.md,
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
  forgot: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.semibold,
    textAlign: "right",
    marginBottom: theme.spacing.md,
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
