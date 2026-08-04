import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiClient } from "../api/client";
import { User, LanguageCode } from "../types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  /** False right after a fresh registration until the daily-goal step is done. */
  onboarded: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  devAdminLogin: (email?: string, name?: string) => Promise<void>;
  register: (fullName: string, email: string, password: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  updateLanguage: (languageCode: LanguageCode) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [onboarded, setOnboarded] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      // Every fresh app launch/reload requires signing in again — don't
      // restore a previously saved session. (Change this back to restoring
      // from AsyncStorage if you want "stay logged in" behavior later.)
      await AsyncStorage.multiRemove(["token", "user", "onboarded"]);
      setUser(null);
      setOnboarded(true);
      setLoading(false);
    })();
  }, []);

  async function persistSession(token: string, userData: User) {
    await AsyncStorage.setItem("token", token);
    await AsyncStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }

  async function login(email: string, password: string) {
    const { data } = await apiClient.post("/auth/login", { email, password });
    await persistSession(data.token, data.user);
    // Existing users have already picked a language/goal in a previous session.
    await AsyncStorage.setItem("onboarded", "true");
    setOnboarded(true);
  }

  async function devAdminLogin(email?: string, name?: string) {
    const { data } = await apiClient.post("/admin/dev-login", { email, name });
    await persistSession(data.token, data.user);
    await AsyncStorage.setItem("onboarded", "true");
    setOnboarded(true);
  }

  async function loginWithGoogle(idToken: string) {
    const { data } = await apiClient.post("/auth/google", { idToken });
    await persistSession(data.token, data.user);
    // Treat Google sign-in the same as a returning user — skip onboarding.
    // (If the account was just auto-created, selected_language will be
    // empty and the dashboard/logic elsewhere can prompt for it later.)
    await AsyncStorage.setItem("onboarded", "true");
    setOnboarded(true);
  }

  async function register(fullName: string, email: string, password: string, code: string) {
    const { data } = await apiClient.post("/auth/register", { fullName, email, password, code });
    await persistSession(data.token, data.user);
    // New users must go through LanguagePicker -> DailyGoal before reaching the main app.
    await AsyncStorage.setItem("onboarded", "false");
    setOnboarded(false);
  }

  async function completeOnboarding() {
    await AsyncStorage.setItem("onboarded", "true");
    setOnboarded(true);
  }

  async function updateLanguage(languageCode: LanguageCode) {
    const { data } = await apiClient.patch("/users/me/language", { languageCode });
    await AsyncStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
  }
async function refreshUser() {
    try {
      const { data } = await apiClient.get("/users/me");
      await AsyncStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
    } catch {
      // Non-fatal — dashboard just shows slightly stale stats until the next successful refresh.
    }
  }

  async function logout() {
    await AsyncStorage.multiRemove(["token", "user", "onboarded"]);
    setUser(null);
    setOnboarded(true);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, onboarded, login, loginWithGoogle, devAdminLogin, register, logout, completeOnboarding, updateLanguage, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
