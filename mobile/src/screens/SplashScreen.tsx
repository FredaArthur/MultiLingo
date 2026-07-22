import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../types";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";

type Props = NativeStackScreenProps<AuthStackParamList, "Splash">;

const LANGS = ["Twi", "Ga", "Ewe", "Dagbani", "Hausa"];

export default function SplashScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  useEffect(() => {
    const t = setTimeout(() => navigation.replace("Login"), 3000);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.orbLogo}>
        <Text style={{ fontSize: 28 }}>💬</Text>
      </View>
      <Text style={styles.appName}>MultiLingo</Text>
      <Text style={styles.appSub}>Unlock your inner Ghanaian</Text>
      <View style={styles.pillRow}>
        {LANGS.map((l) => (
          <View key={l} style={styles.pill}>
            <Text style={styles.pillText}>{l}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy, alignItems: "center", justifyContent: "center", gap: 8 },
  orbLogo: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.royal,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  appName: { fontSize: 30, fontWeight: "600", color: colors.pearl },
  appSub: { fontSize: 12, color: colors.slate, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 14 },
  pillRow: { flexDirection: "row", gap: 6, flexWrap: "wrap", justifyContent: "center", paddingHorizontal: 40 },
  pill: { borderWidth: 1, borderColor: "rgba(212,168,67,0.3)", borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontSize: 11, color: colors.gold },
});
}
