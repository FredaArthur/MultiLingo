import React from "react";
import { View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import OrbNav, { OrbDestination } from "./OrbNav";
import { useTheme } from "../context/ThemeContext";

/**
 * Wrap any of the 5 orb-reachable screens (Dashboard, SkillTree, Translate,
 * Leaderboard, Profile) with this so the radial nav appears consistently.
 * Drill-down screens (LessonPlayer, Settings, etc.) should NOT use this.
 */
export default function MainLayout({
  active,
  children,
  isPremium,
}: {
  active: OrbDestination;
  children: React.ReactNode;
  isPremium?: boolean;
}) {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.navy }}>
      {children}
      <OrbNav
        active={active}
        onNavigate={(dest) => navigation.navigate(dest)}
        onLongPressSettings={() => navigation.navigate("Settings")}
        isPremium={isPremium}
      />
    </View>
  );
}
