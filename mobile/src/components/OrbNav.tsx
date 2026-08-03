import React, { useRef, useState } from "react";
import { View, Text, TouchableOpacity, Animated, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "../theme/theme";

export type OrbDestination = "Dashboard" | "SkillTree" | "Translate" | "Leaderboard" | "Profile";

interface OrbNavProps {
  active: OrbDestination;
  onNavigate: (dest: OrbDestination) => void;
  onLongPressSettings?: () => void;
  isPremium?: boolean;
}

const ITEMS: { key: OrbDestination; icon: keyof typeof Ionicons.glyphMap; label: string; angle: number }[] = [
  { key: "Profile", icon: "person", label: "Profile", angle: -160 },
  { key: "Leaderboard", icon: "trophy", label: "Ranks", angle: -122 },
  { key: "Dashboard", icon: "home", label: "Home", angle: -90 },
  { key: "Translate", icon: "swap-horizontal", label: "Translate", angle: -58 },
  { key: "SkillTree", icon: "language", label: "Learn", angle: -20 },
];

const RADIUS = 78;

export default function OrbNav({ active, onNavigate, onLongPressSettings, isPremium }: OrbNavProps) {
  const [open, setOpen] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  function toggle() {
    const next = !open;
    setOpen(next);
    Animated.spring(anim, {
      toValue: next ? 1 : 0,
      useNativeDriver: true,
      friction: 7,
      tension: 60,
    }).start();
  }

  function handleSelect(dest: OrbDestination) {
    onNavigate(dest);
    setOpen(false);
    Animated.spring(anim, { toValue: 0, useNativeDriver: true, friction: 7, tension: 60 }).start();
  }

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: (Platform.OS === "ios" ? 28 : 20) + insets.bottom }]}>
      {ITEMS.map((item) => {
        const rad = (item.angle * Math.PI) / 180;
        const tx = Math.cos(rad) * RADIUS;
        const ty = Math.sin(rad) * RADIUS;
        const isActive = active === item.key;

        const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [0, tx] });
        const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, ty] });
        const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] });
        const opacity = anim;

        return (
          <Animated.View
            key={item.key}
            pointerEvents={open ? "auto" : "none"}
            style={[
              styles.node,
              isActive && styles.nodeActive,
              { transform: [{ translateX }, { translateY }, { scale }], opacity },
            ]}
          >
            <TouchableOpacity style={styles.nodeTouchable} onPress={() => handleSelect(item.key)}>
              <Ionicons name={item.icon} size={18} color={theme.colors.primary} />
              <Text style={styles.nodeLabel}>{item.label}</Text>
            </TouchableOpacity>
          </Animated.View>
        );
      })}

      <TouchableOpacity
        style={styles.orbCenter}
        onPress={toggle}
        onLongPress={onLongPressSettings}
        activeOpacity={0.85}
      >
        <Ionicons name="globe-outline" size={26} color="#FFFFFF" />
        {isPremium && (
          <View style={styles.crownBadge}>
            <Ionicons name="star" size={10} color="#F59E0B" />
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    alignSelf: "center",
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  orbCenter: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
    zIndex: 2,
  },
  crownBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  node: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
    elevation: 4,
  },
  nodeActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  nodeTouchable: { alignItems: "center", justifyContent: "center" },
  nodeLabel: { fontSize: 8, color: theme.colors.textPrimary, marginTop: 1, fontWeight: "600" },
});
