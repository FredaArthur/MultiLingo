import React, { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../types";
import { Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen, Input, PrimaryButton, GhostButton, Divider } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { MultiLingoIcon } from "../components/MultiLingoLogo";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export default function RegisterScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleRegister() {
    if (!fullName || !email || !password) {
      Alert.alert("Missing info", "Please fill in all fields.");
      return;
    }
    setSubmitting(true);
    try {
      await register(fullName, email, password);
      navigation.replace("LanguagePicker");
    } catch (err: any) {
      Alert.alert("Registration failed", err?.response?.data?.error || "Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <MultiLingoIcon width={52} />
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Join 50,000+ Ghanaian learners</Text>
      </View>

      <Input placeholder="Full name" value={fullName} onChangeText={setFullName} />
      <Input placeholder="Email address" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Input placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />

      <PrimaryButton title={submitting ? "Creating..." : "Create account"} onPress={handleRegister} disabled={submitting} />

      <Divider />
      <GhostButton title="Continue with Google" onPress={() => Alert.alert("Coming soon", "Google sign-in isn't wired up yet.")} />

      <Text style={styles.switchText} onPress={() => navigation.navigate("Login")}>
        Already have an account? <Text style={{ color: colors.gold }}>Log in</Text>
      </Text>
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
  header: { alignItems: "center", marginBottom: 24, marginTop: 24 },
  title: { fontSize: 22, fontWeight: "600", color: colors.pearl, marginTop: 10 },
  subtitle: { fontSize: 13, color: colors.slate, marginTop: 4 },
  switchText: { textAlign: "center", marginTop: 24, color: colors.slate, fontSize: 13 },
});
}
