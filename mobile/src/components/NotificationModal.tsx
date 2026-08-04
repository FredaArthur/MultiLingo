import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import { theme } from "../theme/theme";
import {
  AppNotification,
  getInAppNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  clearAllNotifications,
} from "../utils/notifications";

interface Props {
  visible: boolean;
  onClose: () => void;
  onNotificationsUpdated?: (unreadCount: number) => void;
}

export default function NotificationModal({ visible, onClose, onNotificationsUpdated }: Props) {
  const { colors } = useTheme();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const loadNotifications = async () => {
    setLoading(true);
    const data = await getInAppNotifications();
    setNotifications(data);
    setLoading(false);
    const unread = data.filter((n) => !n.read).length;
    if (onNotificationsUpdated) onNotificationsUpdated(unread);
  };

  useEffect(() => {
    if (visible) {
      loadNotifications();
    }
  }, [visible]);

  const handleMarkRead = async (id: string) => {
    const updated = await markNotificationAsRead(id);
    setNotifications(updated);
    const unread = updated.filter((n) => !n.read).length;
    if (onNotificationsUpdated) onNotificationsUpdated(unread);
  };

  const handleMarkAllRead = async () => {
    const updated = await markAllNotificationsAsRead();
    setNotifications(updated);
    if (onNotificationsUpdated) onNotificationsUpdated(0);
  };

  const handleClearAll = async () => {
    await clearAllNotifications();
    setNotifications([]);
    if (onNotificationsUpdated) onNotificationsUpdated(0);
  };

  const filteredList = notifications.filter((n) => (filter === "unread" ? !n.read : true));
  const unreadCount = notifications.filter((n) => !n.read).length;

  const getTypeIcon = (type: AppNotification["type"]) => {
    switch (type) {
      case "streak":
        return { name: "flame" as const, color: "#EF4444" };
      case "achievement":
        return { name: "trophy" as const, color: "#F59E0B" };
      case "duel":
        return { name: "shield-checkmark" as const, color: "#8B5CF6" };
      case "lesson":
        return { name: "book" as const, color: "#3B82F6" };
      default:
        return { name: "notifications" as const, color: theme.colors.primary };
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          {/* Header */}
          <View style={[styles.header, { borderColor: colors.border }]}>
            <View style={styles.headerLeft}>
              <Ionicons name="notifications" size={24} color={theme.colors.primary} />
              <Text style={[styles.title, { color: colors.textPrimary }]}>Notifications</Text>
              {unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
                </View>
              )}
            </View>

            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Filter Bar & Quick Actions */}
          <View style={styles.actionsRow}>
            <View style={styles.filterTabs}>
              <TouchableOpacity
                style={[styles.filterChip, filter === "all" && styles.filterChipActive]}
                onPress={() => setFilter("all")}
              >
                <Text style={[styles.filterChipText, filter === "all" && styles.filterChipTextActive]}>
                  All ({notifications.length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.filterChip, filter === "unread" && styles.filterChipActive]}
                onPress={() => setFilter("unread")}
              >
                <Text style={[styles.filterChipText, filter === "unread" && styles.filterChipTextActive]}>
                  Unread ({unreadCount})
                </Text>
              </TouchableOpacity>
            </View>

            {notifications.length > 0 && (
              <View style={styles.actionLinks}>
                <TouchableOpacity onPress={handleMarkAllRead}>
                  <Text style={[styles.actionText, { color: colors.primary }]}>Read All</Text>
                </TouchableOpacity>
                <Text style={styles.dotSeparator}>·</Text>
                <TouchableOpacity onPress={handleClearAll}>
                  <Text style={[styles.actionText, { color: colors.slate }]}>Clear</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Notification List */}
          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
          ) : filteredList.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="notifications-off-outline" size={48} color={colors.slate} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                {filter === "unread" ? "No Unread Notifications" : "No Notifications"}
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.slate }]}>
                You're all caught up! Practice daily to stay on top of your streak.
              </Text>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.listContainer}>
              {filteredList.map((item) => {
                const iconInfo = getTypeIcon(item.type);
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.card,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                      !item.read && styles.unreadCard,
                    ]}
                    onPress={() => handleMarkRead(item.id)}
                  >
                    <View style={[styles.iconCircle, { backgroundColor: iconInfo.color + "1A" }]}>
                      <Ionicons name={iconInfo.name} size={20} color={iconInfo.color} />
                    </View>

                    <View style={styles.cardBody}>
                      <View style={styles.cardTitleRow}>
                        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                          {item.title}
                        </Text>
                        {!item.read && <View style={styles.unreadDot} />}
                      </View>
                      <Text style={[styles.cardBodyText, { color: colors.slate }]}>{item.body}</Text>
                      <Text style={styles.timestamp}>
                        {new Date(item.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    height: "80%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: theme.spacing.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: "700",
  },
  unreadBadge: {
    backgroundColor: "#EF4444",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  unreadBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  closeBtn: {
    padding: 4,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: theme.spacing.md,
  },
  filterTabs: {
    flexDirection: "row",
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
  },
  filterChipText: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: "600",
    color: "#64748B",
  },
  filterChipTextActive: {
    color: "#FFFFFF",
  },
  actionLinks: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  actionText: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: "600",
  },
  dotSeparator: {
    color: "#94A3B8",
  },
  loadingBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: "700",
    marginTop: theme.spacing.md,
  },
  emptySubtitle: {
    fontSize: theme.typography.fontSize.xs,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 18,
  },
  listContainer: {
    paddingBottom: 24,
  },
  card: {
    flexDirection: "row",
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    marginBottom: theme.spacing.sm,
    alignItems: "flex-start",
  },
  unreadCard: {
    backgroundColor: "#EFF6FF",
    borderColor: "#BFDBFE",
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: theme.spacing.md,
  },
  cardBody: {
    flex: 1,
  },
  cardTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: "700",
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#3B82F6",
  },
  cardBodyText: {
    fontSize: theme.typography.fontSize.xs,
    lineHeight: 18,
    marginBottom: 6,
  },
  timestamp: {
    fontSize: 10,
    color: "#94A3B8",
  },
});
