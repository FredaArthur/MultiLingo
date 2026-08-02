import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import { AuthStackParamList } from "../types";
import { Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen, Input, PrimaryButton, GhostButton, Divider } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { MultiLingoIcon } from "../components/MultiLingoLogo";

WebBrowser.maybeCompleteAuthSession();

// From the "Multilingo Web client" created in Google Cloud Console.
const GOOGLE_WEB_CLIENT_ID = "144534655616-slc486ameva765nqr3r943ispb631qnl.apps.googleusercontent.com";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const { login, loginWithGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    if (!email || !password) {
      Alert.alert("Missing info", "Please enter your email and password.");
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password);
      // AuthContext user change drives navigation to the main app automatically.
    } catch (err: any) {
      Alert.alert("Login failed", err?.response?.data?.error || "Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <MultiLingoIcon width={52} />
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Continue your language journey</Text>
      </View>

      <Input placeholder="Email address" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Input placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <Text style={styles.forgot} onPress={() => navigation.navigate("ForgotPassword")}>Forgot password?</Text>

      <PrimaryButton title={submitting ? "Signing in..." : "Sign in"} onPress={handleLogin} disabled={submitting} />

      <Divider />
      <GhostButton
        title={googleSubmitting ? "Signing in..." : "Continue with Google"}
        onPress={() => promptAsync()}
        disabled={!request || googleSubmitting}
      />

      <Text style={styles.switchText} onPress={() => navigation.navigate("Register")}>
        Don't have an account? <Text style={{ color: colors.gold }}>Sign up</Text>
      </Text>
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
  header: { alignItems: "center", marginBottom: 24, marginTop: 40 },
  title: { fontSize: 22, fontWeight: "600", color: colors.pearl, marginTop: 10 },
  subtitle: { fontSize: 13, color: colors.slate, marginTop: 4 },
  forgot: { fontSize: 12, color: colors.gold, textAlign: "right", marginBottom: 16 },
  switchText: { textAlign: "center", marginTop: 24, color: colors.slate, fontSize: 13 },
});
}
