export type ThemeMode = "dark" | "light";

export interface Palette {
  mode: ThemeMode;
  background: string;
  surface: string;
  card: string;
  cardBorder: string;
  text: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  slate: string;
  pearl: string;
  navy: string;
  gold: string;
  goldLight: string;
  premium: string;
  royal: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  secondary: string;
  border: string;
  borderStrong: string;
  success: string;
  successLight: string;
  successBg: string;
  danger: string;
  dangerLight: string;
  dangerBg: string;
  warning: string;
  warningLight: string;
  overlay: string;
  overlayWhite05: string;
  overlayWhite08: string;
  overlayGold10: string;
  overlayGold12: string;
  overlayGold15: string;
}

export const darkPalette: Palette = {
  mode: "dark",
  background: "#0B1437",
  surface: "#111C44",
  card: "rgba(17, 28, 68, 0.75)",
  cardBorder: "rgba(255, 255, 255, 0.12)",
  text: "#FFFFFF",
  textPrimary: "#FFFFFF",
  textSecondary: "#A3AED0",
  textMuted: "#A3AED0",
  slate: "#8F9BBA",
  pearl: "#F4F7FE",
  navy: "#0B1437",
  gold: "#FFB800",
  goldLight: "#FFE599",
  premium: "#FFB800",
  royal: "#7C3AED",
  primary: "#7C3AED",
  primaryDark: "#6D28D9",
  primaryLight: "#DDD6FE",
  secondary: "#2563EB",
  border: "rgba(255, 255, 255, 0.12)",
  borderStrong: "rgba(255, 184, 0, 0.35)",
  success: "#05CD99",
  successLight: "#A3EDD7",
  successBg: "rgba(5, 205, 153, 0.15)",
  danger: "#EE5D50",
  dangerLight: "#FFC5C0",
  dangerBg: "rgba(238, 93, 80, 0.15)",
  warning: "#FFB800",
  warningLight: "#FFF1C5",
  overlay: "rgba(11, 20, 55, 0.85)",
  overlayWhite05: "rgba(255, 255, 255, 0.05)",
  overlayWhite08: "rgba(255, 255, 255, 0.08)",
  overlayGold10: "rgba(255, 184, 0, 0.10)",
  overlayGold12: "rgba(255, 184, 0, 0.12)",
  overlayGold15: "rgba(255, 184, 0, 0.15)",
};

export const lightPalette: Palette = {
  mode: "light",
  background: "#F4F7FE",
  surface: "#FFFFFF",
  card: "#FFFFFF",
  cardBorder: "rgba(112, 144, 176, 0.15)",
  text: "#1B2559",
  textPrimary: "#1B2559",
  textSecondary: "#7090B0",
  textMuted: "#A3AED0",
  slate: "#7090B0",
  pearl: "#1B2559",
  navy: "#0B1437",
  gold: "#D99B00",
  goldLight: "#FFB800",
  premium: "#D99B00",
  royal: "#6D28D9",
  primary: "#6D28D9",
  primaryDark: "#4C1D95",
  primaryLight: "#EDE9FE",
  secondary: "#1D4ED8",
  border: "rgba(112, 144, 176, 0.15)",
  borderStrong: "rgba(217, 155, 0, 0.4)",
  success: "#01B574",
  successLight: "#018756",
  successBg: "rgba(1, 181, 116, 0.12)",
  danger: "#E31A1A",
  dangerLight: "#B91C1C",
  dangerBg: "rgba(227, 26, 26, 0.12)",
  warning: "#FFB800",
  warningLight: "#D99B00",
  overlay: "rgba(11, 20, 55, 0.6)",
  overlayWhite05: "rgba(112, 144, 176, 0.06)",
  overlayWhite08: "rgba(112, 144, 176, 0.10)",
  overlayGold10: "rgba(217, 155, 0, 0.08)",
  overlayGold12: "rgba(217, 155, 0, 0.12)",
  overlayGold15: "rgba(217, 155, 0, 0.15)",
};

export const palettes: Record<ThemeMode, Palette> = {
  dark: darkPalette,
  light: lightPalette,
};

export const radius = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  full: 9999,
};

export const borderRadius = {
  sm: 6,
  md: 12,
  lg: 20,
  full: 9999,
};

export const typography = {
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    heading: 30,
  },
  fontWeight: {
    regular: "500" as const,
    medium: "600" as const,
    semibold: "700" as const,
    bold: "800" as const,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const modalTheme = {
  backdropBlur: 10,
  cardRadius: radius.lg,
  borderWidth: 1.5,
  shadowElevation: 10,
  variants: {
    correct: {
      accentColor: darkPalette.success,
      bgColor: darkPalette.successBg,
      borderColor: "rgba(5, 205, 153, 0.4)",
      icon: "checkmark-circle",
    },
    wrong: {
      accentColor: darkPalette.danger,
      bgColor: darkPalette.dangerBg,
      borderColor: "rgba(238, 93, 80, 0.4)",
      icon: "close-circle",
    },
    info: {
      accentColor: darkPalette.gold,
      bgColor: darkPalette.overlayGold15,
      borderColor: darkPalette.borderStrong,
      icon: "information-circle",
    },
    confirm: {
      accentColor: darkPalette.primary,
      bgColor: "rgba(124, 58, 237, 0.15)",
      borderColor: "rgba(124, 58, 237, 0.4)",
      icon: "help-circle",
    },
  },
};

let activeThemeMode: ThemeMode = "dark";

export function setActiveThemeMode(mode: ThemeMode) {
  activeThemeMode = mode;
}

export const theme = {
  get colors(): Palette {
    return palettes[activeThemeMode];
  },
  typography,
  spacing,
  borderRadius,
  radius,
  modalTheme,
};
