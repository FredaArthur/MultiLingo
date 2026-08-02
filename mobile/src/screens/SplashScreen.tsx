import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../types";
import { radius, Palette } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";
import { MultiLingoLogo } from "../components/MultiLingoLogo";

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
      <MultiLingoLogo width={210} />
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
  container: { flex: 1, backgroundColor: colors.navy, alignItems: "center", justifyContent: "center", gap: 10 },
  appSub: { fontSize: 12, color: colors.slate, letterSpacing: 1.5, textTransform: "uppercase", marginTop: 10, marginBottom: 14 },
  pillRow: { flexDirection: "row", gap: 6, flexWrap: "wrap", justifyContent: "center", paddingHorizontal: 40 },
  pill: { borderWidth: 1, borderColor: "rgba(212,168,67,0.3)", borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontSize: 11, color: colors.gold },
});
}
