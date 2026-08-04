import React, { useState, useEffect } from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import OrbNav, { OrbDestination } from "./OrbNav";
import NotificationModal from "./NotificationModal";
import { getInAppNotifications } from "../utils/notifications";
import { useTheme } from "../context/ThemeContext";

/**
 * Wrap any of the 4 orb-reachable screens (Dashboard, SkillTree, Leaderboard, Profile)
 * with this so the radial nav and Notification Bell appear consistently.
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
  const [modalVisible, setModalVisible] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    getInAppNotifications().then((list) => {
      const count = list.filter((n) => !n.read).length;
      setUnreadCount(count);
    });
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Top Floating Notification Bell */}
      <View style={styles.topBar} pointerEvents="box-none">
        <TouchableOpacity
          style={[styles.bellBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="notifications-outline" size={20} color={colors.textPrimary} />
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount > 9 ? "9+" : unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {children}

      <OrbNav
        active={active}
        onNavigate={(dest) => navigation.navigate(dest)}
        onLongPressSettings={() => navigation.navigate("Settings")}
        isPremium={isPremium}
      />

      <NotificationModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onNotificationsUpdated={(count) => setUnreadCount(count)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    position: "absolute",
    top: 48,
    right: 16,
    zIndex: 999,
  },
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: "#EF4444",
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "700",
  },
});
