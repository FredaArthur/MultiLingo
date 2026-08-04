import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, Text, View } from "react-native";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { MultiLingoIcon } from "../components/MultiLingoLogo";
import SplashScreen from "../screens/SplashScreen";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import VerifyRegistrationScreen from "../screens/VerifyRegistrationScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen";
import ResetPasswordScreen from "../screens/ResetPasswordScreen";
import LanguagePickerScreen from "../screens/LanguagePickerScreen";
import DailyGoalScreen from "../screens/DailyGoalScreen";

import DashboardScreen from "../screens/DashboardScreen";
import SkillTreeScreen from "../screens/SkillTreeScreen";
import LeaderboardScreen from "../screens/LeaderboardScreen";
import ProfileScreen from "../screens/ProfileScreen";

import LessonPlayerScreen from "../screens/LessonPlayerScreen";
import ListeningScreen from "../screens/ListeningScreen";
import SpeakingScreen from "../screens/SpeakingScreen";
import CulturalCardScreen from "../screens/CulturalCardScreen";
import StoryModeScreen from "../screens/StoryModeScreen";
import SettingsScreen from "../screens/SettingsScreen";
import AccountScreen from "../screens/AccountScreen";
import AboutScreen from "../screens/AboutScreen";
import WordGameScreen from "../screens/WordGameScreen";
import AdminPanelScreen from "../screens/AdminPanelScreen";

const Stack = createNativeStackNavigator<any>();

// react-navigation v6's ScreenComponentType union (ComponentType<{}> |
// ComponentType<...>) doesn't resolve under TypeScript 6.0's stricter
// contravariance checks. All of these are real screen components, so unwrap
// them to ComponentType<any> to keep the navigator wiring type-checking.
const asScreen = (c: React.ComponentType<any>): React.ComponentType<any> => c;

function HeaderTitle({ title }: { title: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <MultiLingoIcon width={22} />
      <Text style={{ color: colors.textPrimary, fontSize: 17, fontWeight: "600" }}>{title}</Text>
    </View>
  );
}

export default function AppNavigator() {
  const { user, loading, onboarded } = useAuth();
  const { colors } = useTheme();

  const screenOptions = {
    headerStyle: { backgroundColor: colors.surface },
    headerTintColor: colors.gold,
    headerTitleStyle: { color: colors.textPrimary },
    contentStyle: { backgroundColor: colors.background },
  } as const;

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.gold} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={screenOptions}>
        {!user ? (
          <>
            <Stack.Screen name="Splash" component={asScreen(SplashScreen)} options={{ headerShown: false }} />
            <Stack.Screen name="Login" component={asScreen(LoginScreen)} options={{ headerShown: false }} />
            <Stack.Screen name="Register" component={asScreen(RegisterScreen)} options={{ headerShown: false }} />
            <Stack.Screen name="VerifyRegistration" component={asScreen(VerifyRegistrationScreen)} options={{ title: "" }} />
            <Stack.Screen name="ForgotPassword" component={asScreen(ForgotPasswordScreen)} options={{ title: "" }} />
            <Stack.Screen name="ResetPassword" component={asScreen(ResetPasswordScreen)} options={{ title: "" }} />
            <Stack.Screen name="AdminPanel" component={asScreen(AdminPanelScreen)} options={{ title: "Admin Panel" }} />
          </>
        ) : !onboarded ? (
          <>
            <Stack.Screen name="LanguagePicker" component={asScreen(LanguagePickerScreen)} options={{ title: "" }} />
            <Stack.Screen name="DailyGoal" component={asScreen(DailyGoalScreen)} options={{ title: "" }} />
            <Stack.Screen name="AdminPanel" component={asScreen(AdminPanelScreen)} options={{ title: "Admin Panel" }} />
          </>
        ) : (
          <>
            {/* Orb-reachable top-level screens */}
            <Stack.Screen name="Dashboard" component={asScreen(DashboardScreen)} options={{ headerShown: false }} />
            <Stack.Screen name="SkillTree" component={asScreen(SkillTreeScreen)} options={{ headerTitle: () => <HeaderTitle title="Skill Tree" /> }} />
            <Stack.Screen name="Leaderboard" component={asScreen(LeaderboardScreen)} options={{ headerTitle: () => <HeaderTitle title="Leaderboard" /> }} />
            <Stack.Screen name="Profile" component={asScreen(ProfileScreen)} options={{ headerTitle: () => <HeaderTitle title="Profile" /> }} />

            {/* Drill-down screens (no orb) */}
            <Stack.Screen name="LessonPlayer" component={asScreen(LessonPlayerScreen)} options={{ title: "Lesson" }} />
            <Stack.Screen name="Listening" component={asScreen(ListeningScreen)} options={{ title: "Listening" }} />
            <Stack.Screen name="Speaking" component={asScreen(SpeakingScreen)} options={{ title: "Speaking" }} />
            <Stack.Screen name="CulturalCard" component={asScreen(CulturalCardScreen)} options={{ title: "Culture" }} />
            <Stack.Screen name="StoryMode" component={asScreen(StoryModeScreen)} options={{ title: "Story Mode" }} />
            <Stack.Screen name="Settings" component={asScreen(SettingsScreen)} options={{ title: "Settings" }} />
            <Stack.Screen name="Account" component={asScreen(AccountScreen)} options={{ title: "Account" }} />
            <Stack.Screen name="About" component={asScreen(AboutScreen)} options={{ title: "About MultiLingo" }} />
            <Stack.Screen name="WordGame" component={asScreen(WordGameScreen)} options={{ title: "Word Builder" }} />
            <Stack.Screen name="AdminPanel" component={asScreen(AdminPanelScreen)} options={{ title: "Admin Panel" }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
