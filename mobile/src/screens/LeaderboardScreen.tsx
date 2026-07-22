import React, { useCallback, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { Screen } from "../components/ui";
import MainLayout from "../components/MainLayout";
import { useAuth } from "../context/AuthContext";
import { apiClient } from "../api/client";

const TABS = ["Weekly", "Monthly", "All time"];

interface Row {
  rank: number;
  id: string;
  display_name: string;
  xp_total: number;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function LeaderboardScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const { user } = useAuth();
  const [tab, setTab] = useState("All time");
  const [rows, setRows] = useState<Row[]>([]);
  const [me, setMe] = useState<Row | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await apiClient.get("/leaderboard");
      setRows(data.leaderboard);
      setMe(data.me);
    } catch {
      // Empty state below covers this.
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const isMe = (r: Row) => r.id === user?.id;

  return (
    <MainLayout active="Leaderboard">
      <Screen>
        <View style={styles.tabRow}>
          {TABS.map((t) => (
            <TouchableOpacity key={t} style={styles.tab} onPress={() => setTab(t)}>
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
              {tab === t && <View style={styles.tabUnderline} />}
            </TouchableOpacity>
          ))}
        </View>
        {tab !== "All time" && (
          <Text style={styles.note}>Weekly/Monthly ranges are coming soon — showing all-time for now.</Text>
        )}

        {loading && <ActivityIndicator color={colors.gold} style={{ marginTop: 20 }} />}

        {!loading && rows.length === 0 && <Text style={styles.note}>No ranked learners yet — be the first!</Text>}

        {!loading &&
          rows.map((r) => (
            <View key={r.id} style={[styles.row, isMe(r) && styles.youRow]}>
              <Text style={[styles.rank, r.rank <= 2 && styles.rankGold, isMe(r) && { color: colors.gold }]}>{r.rank}</Text>
              <View style={[styles.avatar, r.rank <= 2 && { borderColor: colors.gold }]}>
                <Text style={styles.avatarText}>{initials(r.display_name)}</Text>
              </View>
              <Text style={[styles.name, isMe(r) && { color: colors.gold }]}>{isMe(r) ? "You" : r.display_name}</Text>
              <Text style={[styles.xp, isMe(r) && { color: colors.gold }]}>{r.xp_total.toLocaleString()}</Text>
            </View>
          ))}

        {!loading && me && !rows.some((r) => r.id === me.id) && (
          <View style={[styles.row, styles.youRow]}>
            <Text style={[styles.rank, { color: colors.gold }]}>{me.rank}</Text>
            <View style={[styles.avatar, { borderColor: colors.gold }]}>
              <Text style={styles.avatarText}>{initials(me.display_name)}</Text>
            </View>
            <Text style={[styles.name, { color: colors.gold }]}>You</Text>
            <Text style={[styles.xp, { color: colors.gold }]}>{me.xp_total.toLocaleString()}</Text>
          </View>
        )}
      </Screen>
    </MainLayout>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
  tabRow: { flexDirection: "row", marginBottom: 6 },
  tab: { flex: 1, alignItems: "center", paddingVertical: 8 },
  tabText: { fontSize: 12, color: colors.slate },
  tabTextActive: { color: colors.gold },
  tabUnderline: { height: 2, backgroundColor: colors.gold, width: "70%", marginTop: 4, borderRadius: 1 },
  note: { fontSize: 11, color: colors.slate, marginBottom: 10, textAlign: "center" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  youRow: { backgroundColor: "rgba(212,168,67,0.08)", borderRadius: 8, paddingHorizontal: 8 },
  rank: { width: 20, textAlign: "center", fontSize: 13, fontWeight: "600", color: colors.slate },
  rankGold: { color: colors.gold },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(26,58,143,0.6)",
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 11, color: colors.pearl },
  name: { flex: 1, fontSize: 13, color: colors.pearl },
  xp: { fontSize: 13, color: colors.gold },
});
}
