import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Point this to your machine's LAN IP when testing on a physical device,
// e.g. http://192.168.1.5:4000/api — localhost won't work from a real phone.
export const API_BASE_URL = "http://10.76.113.147:4000/api";

// Base URL for static files (avatars, and anything else served outside /api),
// served by the backend's WebConfig resource handler — no /api suffix.
export const AUDIO_BASE_URL = "http://10.76.113.147:4000";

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
