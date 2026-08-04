import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from "react-native";
import { Screen, Input, PrimaryButton, GhostButton, Card } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { apiClient } from "../api/client";

export default function AdminPanelScreen({ navigation }: any) {
  const { user, devAdminLogin, logout } = useAuth();
  const { colors } = useTheme();

  const [customEmail, setCustomEmail] = useState("");
  const [customName, setCustomName] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  async function handleQuickDevLogin() {
    setLoading(true);
    try {
      await devAdminLogin("admin@multilingo.com", "Dev Admin");
      Alert.alert("Success", "Signed in as Dev Admin!");
    } catch (err: any) {
      Alert.alert("Dev Login Error", err?.response?.data?.error || err.message || "Failed to log in as dev admin");
    } finally {
      setLoading(false);
    }
  }

  async function handleCustomDevLogin() {
    if (!customEmail.trim()) {
      Alert.alert("Missing Email", "Please enter a test email address.");
      return;
    }
    setLoading(true);
    try {
      await devAdminLogin(customEmail.trim(), customName.trim() || undefined);
      Alert.alert("Success", `Signed in as ${customEmail.trim()}!`);
    } catch (err: any) {
      Alert.alert("Dev Login Error", err?.response?.data?.error || err.message || "Failed to log in");
    } finally {
      setLoading(false);
    }
  }

  async function checkApiStatus() {
    setStatusLoading(true);
    setApiStatus(null);
    try {
      const startTime = Date.now();
      const res = await apiClient.get("/admin/status");
      const elapsed = Date.now() - startTime;
      setApiStatus(`✅ API Active (${elapsed}ms)\nStatus: ${res.data?.status || "OK"}\nEnv: ${res.data?.environment || "dev"}`);
    } catch (err: any) {
      setApiStatus(`❌ API Error: ${err?.message || "Connection refused"}`);
    } finally {
      setStatusLoading(false);
    }
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Developer & Admin Panel</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Diagnostic tools and quick dev authentication
          </Text>
        </View>

        {/* Current Active Session */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.gold }]}>Current Session</Text>
          {user ? (
            <View>
              <Text style={[styles.infoText, { color: colors.textPrimary }]}>
                User: <Text style={{ fontWeight: "700" }}>{user.display_name}</Text>
              </Text>
              <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                Email: {user.email}
              </Text>
              <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                Selected Language: {user.selected_language || "None"}
              </Text>
              <View style={{ marginTop: 12 }}>
                <GhostButton title="Sign Out Current User" onPress={logout} />
              </View>
            </View>
          ) : (
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              No user currently authenticated.
            </Text>
          )}
        </Card>

        {/* Quick Dev Admin Auth */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.gold }]}>Bypass & Quick Dev Login</Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            Instantly log in as a developer admin account without needing email verification codes.
          </Text>

          <PrimaryButton
            title={loading ? "Authenticating..." : "Login as Default Admin"}
            onPress={handleQuickDevLogin}
            disabled={loading}
          />

          <View style={styles.divider} />

          <Text style={[styles.label, { color: colors.textPrimary }]}>Custom Dev Email Login</Text>
          <Input
            placeholder="dev-test@multilingo.com"
            value={customEmail}
            onChangeText={setCustomEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Input
            placeholder="Display Name (optional)"
            value={customName}
            onChangeText={setCustomName}
          />
          <GhostButton
            title={loading ? "Authenticating..." : "Login with Custom Dev Email"}
            onPress={handleCustomDevLogin}
            disabled={loading}
          />
        </Card>

        {/* Testing Secrets & Codes */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.gold }]}>Dev Master Verification Codes</Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            Use these master codes during regular Registration or Password Reset flows to bypass email verification:
          </Text>
          <View style={styles.codeRow}>
            <View style={[styles.codeBadge, { backgroundColor: colors.surface }]}>
              <Text style={[styles.codeText, { color: colors.gold }]}>123456</Text>
            </View>
            <View style={[styles.codeBadge, { backgroundColor: colors.surface }]}>
              <Text style={[styles.codeText, { color: colors.gold }]}>000000</Text>
            </View>
          </View>
        </Card>

        {/* Backend System Check */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.gold }]}>Backend API Diagnostics</Text>
          <GhostButton
            title={statusLoading ? "Checking..." : "Ping Backend API Status"}
            onPress={checkApiStatus}
            disabled={statusLoading}
          />
          {apiStatus && (
            <View style={[styles.statusBox, { backgroundColor: colors.surface }]}>
              <Text style={[styles.statusText, { color: colors.textPrimary }]}>{apiStatus}</Text>
            </View>
          )}
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  header: {
    marginBottom: 16,
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  card: {
    marginBottom: 16,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    marginBottom: 12,
    lineHeight: 18,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginVertical: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },
  codeRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  codeBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.3)",
  },
  codeText: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 2,
  },
  statusBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
  },
  statusText: {
    fontFamily: "monospace",
    fontSize: 12,
    lineHeight: 18,
  },
});
