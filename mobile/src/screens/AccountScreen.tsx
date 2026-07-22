import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen } from "../components/ui";
import { useAuth } from "../context/AuthContext";

function Row({ label, value, styles }: { label: string; value: string; styles: ReturnType<typeof makeStyles> }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export default function AccountScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const joined = user?.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { year: "numeric", month: "long" }) : "—";

  return (
    <Screen>
      <View style={styles.card}>
        <Row label="Full name" value={user?.display_name || "—"} styles={styles} />
        <Row label="Email" value={user?.email || "—"} styles={styles} />
        <Row label="Member since" value={joined} styles={styles} />
        <Row label="Total XP" value={String(user?.xp_total ?? 0)} styles={styles} />
        <Row label="Day streak" value={String(user?.streak_count ?? 0)} styles={styles} />
      </View>
      <Text style={styles.note}>
        Need to change your name or email? That's not wired up yet — for now, reach out if something looks wrong.
      </Text>
    </Screen>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.overlayWhite05,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      overflow: "hidden",
    },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.overlayWhite08,
    },
    label: { fontSize: 13, color: colors.slate },
    value: { fontSize: 13, color: colors.pearl, fontWeight: "600" },
    note: { fontSize: 11, color: colors.slate, marginTop: 16, textAlign: "center", lineHeight: 16 },
  });
}
