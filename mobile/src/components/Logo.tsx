import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../theme/theme";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "default" | "white-text" | "blue-text";
  showSubtitle?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  size = "md",
  variant = "default",
  showSubtitle = false,
}) => {
  const isLingoWhite = variant === "white-text";
  
  const scale = {
    sm: { pillPadding: 6, fontMulti: 14, fontLingo: 16, iconSize: 14, bubbleTop: -10, gap: 4 },
    md: { pillPadding: 10, fontMulti: 18, fontLingo: 20, iconSize: 18, bubbleTop: -14, gap: 6 },
    lg: { pillPadding: 14, fontMulti: 24, fontLingo: 28, iconSize: 24, bubbleTop: -18, gap: 8 },
    xl: { pillPadding: 18, fontMulti: 32, fontLingo: 36, iconSize: 32, bubbleTop: -24, gap: 10 },
  }[size];

  return (
    <View style={styles.container}>
      <View style={[styles.logoRow, { gap: scale.gap }]}>
        {/* Blue Pill Container with Speech Bubble */}
        <View style={styles.pillWrapper}>
          <View style={[styles.speechBubble, { top: scale.bubbleTop }]}>
            <Ionicons name="chatbubble-ellipses" size={scale.iconSize} color="#0047FF" />
          </View>
          <View style={[styles.bluePill, { paddingHorizontal: scale.pillPadding, paddingVertical: scale.pillPadding / 2.5 }]}>
            <Text style={[styles.multiText, { fontSize: scale.fontMulti }]}>Multi</Text>
          </View>
        </View>

        {/* Lingo Text */}
        <Text
          style={[
            styles.lingoText,
            { fontSize: scale.fontLingo },
            isLingoWhite ? styles.textWhite : styles.textDark,
          ]}
        >
          Lingo
        </Text>
      </View>

      {showSubtitle && (
        <Text style={[styles.subtitle, isLingoWhite && styles.textWhiteMuted]}>
          Ghanaian Language Learning
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  pillWrapper: {
    position: "relative",
    alignItems: "center",
  },
  speechBubble: {
    position: "absolute",
    zIndex: 2,
  },
  bluePill: {
    backgroundColor: "#0047FF",
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
    shadowColor: "#0047FF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  multiText: {
    color: "#FFFFFF",
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  lingoText: {
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  textWhite: {
    color: "#FFFFFF",
  },
  textDark: {
    color: "#1E293B",
  },
  subtitle: {
    marginTop: 4,
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
    letterSpacing: 0.5,
  },
  textWhiteMuted: {
    color: "#E2E8F0",
  },
});
