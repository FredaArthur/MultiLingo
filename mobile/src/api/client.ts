import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

// If EXPO_PUBLIC_API_BASE_URL is set (e.g. your Railway URL,
// https://multilingo-backend.up.railway.app), use it as-is — no port
// guessing needed since Railway serves over 443.
//
// Otherwise fall back to local dev: auto-detect the LAN IP Metro is
// already using (visible as exp://<ip>:8081 when you run expo start),
// so you never have to hand-edit an IP again for local testing.
function resolveLocalHost(): string {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as any).expoGoConfig?.debuggerHost;
  if (hostUri) {
    return hostUri.split(":")[0];
  }
  return "localhost";
}

const HOSTED_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;
const LOCAL_HOST = process.env.EXPO_PUBLIC_API_HOST || resolveLocalHost();

export const API_BASE_URL = HOSTED_BASE_URL
  ? `${HOSTED_BASE_URL}/api`
  : `http://${LOCAL_HOST}:4000/api`;

// Base URL for static files (avatars, and anything else served outside /api),
// served by the backend's WebConfig resource handler — no /api suffix.
export const AUDIO_BASE_URL = HOSTED_BASE_URL || `http://${LOCAL_HOST}:4000`;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

apiClient.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});