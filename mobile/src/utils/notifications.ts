import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import Constants from "expo-constants";

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: "streak" | "achievement" | "duel" | "lesson" | "system";
  timestamp: string;
  read: boolean;
}

export interface NotificationSettings {
  dailyReminders: boolean;
  streakAlerts: boolean;
  achievements: boolean;
  reminderHour: number;
  reminderMinute: number;
}

const NOTIFICATIONS_STORAGE_KEY = "multilingo_app_notifications";
const SETTINGS_STORAGE_KEY = "multilingo_notification_preferences";

// Centralized foreground notification behavior configuration
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Register device for Expo Remote Push Notifications & return Push Token
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  let token: string | null = null;

  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "MultiLingo Learning Reminders",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#D4A843",
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      return null;
    }

    // Safely retrieve Expo Push Token for remote notifications
    try {
      const projectId =
        Constants?.expoConfig?.extra?.eas?.projectId || Constants?.easConfig?.projectId;
      const pushTokenData = await Notifications.getExpoPushTokenAsync(
        projectId ? { projectId } : undefined
      );
      token = pushTokenData.data;
      console.log("📲 Expo Remote Push Token registered:", token);
    } catch (e) {
      console.warn(
        "Could not retrieve Expo Remote Push Token (running on simulator or missing EAS projectId):",
        e
      );
    }
  } catch (error) {
    console.warn("Error registering for push notifications:", error);
  }

  return token;
}

/**
 * Setup foreground notification listener to auto-add received notifications to in-app history
 */
export function setupNotificationListeners(): () => void {
  const subscription = Notifications.addNotificationReceivedListener(async (notification) => {
    const { title, body, data } = notification.request.content;
    if (title && body) {
      await addInAppNotification({
        id: notification.request.identifier || Date.now().toString(),
        title,
        body,
        type: (data?.type as AppNotification["type"]) || "system",
        timestamp: new Date().toISOString(),
        read: false,
      });
    }
  });

  return () => subscription.remove();
}

/**
 * Request notification permissions from device OS
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    const token = await registerForPushNotificationsAsync();
    const { status } = await Notifications.getPermissionsAsync();
    return status === "granted" || token !== null;
  } catch (error) {
    console.warn("Error requesting notification permissions:", error);
    return false;
  }
}

/**
 * Schedule daily practice reminder at specified hour/minute (e.g. 20:00 = 8 PM)
 */
export async function scheduleDailyPracticeReminder(
  hour: number = 20,
  minute: number = 0
): Promise<boolean> {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) return false;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Keep Your Streak Alive! 🇬🇭",
        body: "Your daily Ghanaian language lesson is waiting. Take 5 minutes to practice today!",
        sound: true,
        data: { type: "streak" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });

    // Save preferences
    await updateNotificationSettings({ dailyReminders: true, reminderHour: hour, reminderMinute: minute });
    return true;
  } catch (error) {
    console.warn("Failed to schedule daily practice reminder:", error);
    return false;
  }
}

/**
 * Send an immediate local notification (e.g. when earning a badge or completing a streak)
 */
export async function sendInstantLocalNotification(
  title: string,
  body: string,
  type: AppNotification["type"] = "system"
): Promise<void> {
  try {
    const hasPermission = await requestNotificationPermissions();
    if (hasPermission) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: true,
          data: { type },
        },
        trigger: null, // Send immediately
      });
    }

    // Add to in-app notification center history
    await addInAppNotification({
      id: Date.now().toString(),
      title,
      body,
      type,
      timestamp: new Date().toISOString(),
      read: false,
    });
  } catch (error) {
    console.warn("Error sending instant notification:", error);
  }
}

/**
 * In-App Notification Center Persistence Helpers
 */
export async function getInAppNotifications(): Promise<AppNotification[]> {
  try {
    const stored = await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (!stored) {
      // Default initial notifications if empty
      const defaultNotifications: AppNotification[] = [
        {
          id: "welcome-1",
          title: "Welcome to MultiLingo! 🇬🇭",
          body: "Start your language learning journey today and keep your streak alive.",
          type: "system",
          timestamp: new Date().toISOString(),
          read: false,
        },
        {
          id: "streak-1",
          title: "Daily Goal Ready",
          body: "Complete 1 lesson today to earn your 10 XP bonus.",
          type: "streak",
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          read: false,
        },
      ];
      await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(defaultNotifications));
      return defaultNotifications;
    }
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export async function addInAppNotification(notification: AppNotification): Promise<void> {
  try {
    const current = await getInAppNotifications();
    const updated = [notification, ...current.slice(0, 49)]; // keep latest 50
    await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.warn("Failed to add in-app notification:", error);
  }
}

export async function markNotificationAsRead(id: string): Promise<AppNotification[]> {
  try {
    const current = await getInAppNotifications();
    const updated = current.map((n) => (n.id === id ? { ...n, read: true } : n));
    await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export async function markAllNotificationsAsRead(): Promise<AppNotification[]> {
  try {
    const current = await getInAppNotifications();
    const updated = current.map((n) => ({ ...n, read: true }));
    await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export async function clearAllNotifications(): Promise<void> {
  try {
    await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify([]));
  } catch (error) {
    console.warn("Failed to clear notifications:", error);
  }
}

export async function getNotificationSettings(): Promise<NotificationSettings> {
  try {
    const stored = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // fallback
  }
  return {
    dailyReminders: true,
    streakAlerts: true,
    achievements: true,
    reminderHour: 20,
    reminderMinute: 0,
  };
}

export async function updateNotificationSettings(
  partial: Partial<NotificationSettings>
): Promise<NotificationSettings> {
  const current = await getNotificationSettings();
  const updated = { ...current, ...partial };
  await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}
