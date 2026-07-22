import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

import SplashScreen from "../screens/SplashScreen";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen";
import ResetPasswordScreen from "../screens/ResetPasswordScreen";
import LanguagePickerScreen from "../screens/LanguagePickerScreen";
import DailyGoalScreen from "../screens/DailyGoalScreen";

import DashboardScreen from "../screens/DashboardScreen";
import SkillTreeScreen from "../screens/SkillTreeScreen";
import TranslateScreen from "../screens/TranslateScreen";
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

const Stack = createNativeStackNavigator<any>();

export default function AppNavigator() {
  const { user, loading, onboarded } = useAuth();
  const { colors } = useTheme();

  const screenOptions = {
    headerStyle: { backgroundColor: colors.navy },
    headerTintColor: colors.gold,
    headerTitleStyle: { color: colors.pearl },
    contentStyle: { backgroundColor: colors.navy },
  } as const;

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.navy, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.gold} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={screenOptions}>
        {!user ? (
          <>
            <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ title: "" }} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} options={{ title: "" }} />
          </>
        ) : !onboarded ? (
          <>
            <Stack.Screen name="LanguagePicker" component={LanguagePickerScreen} options={{ title: "" }} />
            <Stack.Screen name="DailyGoal" component={DailyGoalScreen} options={{ title: "" }} />
          </>
        ) : (
          <>
            {/* Orb-reachable top-level screens */}
            <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
            <Stack.Screen name="SkillTree" component={SkillTreeScreen} options={{ title: "Skill Tree" }} />
            <Stack.Screen name="Translate" component={TranslateScreen} options={{ title: "Translate" }} />
            <Stack.Screen name="Leaderboard" component={LeaderboardScreen} options={{ title: "Leaderboard" }} />
            <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: "Profile" }} />

            {/* Drill-down screens (no orb) */}
            <Stack.Screen name="LessonPlayer" component={LessonPlayerScreen} options={{ title: "Lesson" }} />
            <Stack.Screen name="Listening" component={ListeningScreen} options={{ title: "Listening" }} />
            <Stack.Screen name="Speaking" component={SpeakingScreen} options={{ title: "Speaking" }} />
            <Stack.Screen name="CulturalCard" component={CulturalCardScreen} options={{ title: "Culture" }} />
            <Stack.Screen name="StoryMode" component={StoryModeScreen} options={{ title: "Story Mode" }} />
            <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: "Settings" }} />
            <Stack.Screen name="Account" component={AccountScreen} options={{ title: "Account" }} />
            <Stack.Screen name="About" component={AboutScreen} options={{ title: "About MultiLingo" }} />
            <Stack.Screen name="WordGame" component={WordGameScreen} options={{ title: "Word Builder" }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
