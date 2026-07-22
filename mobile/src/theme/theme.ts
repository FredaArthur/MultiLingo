// MultiLingo design tokens — now with dark (default) and light palettes.
// `colors` below stays as a static export for any file that hasn't been
// converted to the theme-aware pattern yet (see ThemeContext.tsx). New/updated
// screens should use useTheme() instead of importing `colors` directly.

const dark = {
  navy: "#0B1437",
  royal: "#1A3A8F",
  gold: "#D4A843",
  goldLight: "#F0C96A",
  pearl: "#F8F7F2",
  slate: "#7B8DB0",
  success: "#2DAE74",
  successLight: "#6EDBA9",
  warn: "#F09575",
  danger: "rgba(220,80,60,0.9)",
  premium: "#8B5CF6",
  premiumLight: "#C4B5FD",
  premiumText: "#E9D5FF",
  surface: "#111D4A",
  card: "#162054",
  border: "rgba(212,168,67,0.18)",
  borderStrong: "rgba(212,168,67,0.35)",
  premiumBorder: "rgba(139,92,246,0.35)",
  text: "#F8F7F2",
  muted: "#7B8DB0",
  overlayWhite05: "rgba(255,255,255,0.05)",
  overlayWhite08: "rgba(255,255,255,0.08)",
  overlayGold10: "rgba(212,168,67,0.10)",
  overlayGold12: "rgba(212,168,67,0.12)",
  overlayGold15: "rgba(212,168,67,0.15)",
};

// Light palette keeps the same Gold/Royal brand accents, but flips the base
// surfaces to light so text/border colors that were tuned for a dark navy
// background still read clearly.
const light = {
  navy: "#F7F5EF", // used as the screen background — name kept for API parity
  royal: "#1A3A8F",
  gold: "#B8862F", // slightly deeper gold for contrast on a light background
  goldLight: "#D4A843",
  pearl: "#1A1F2E", // primary text — was near-white, now near-black
  slate: "#5B6478",
  success: "#1F8F5C",
  successLight: "#2DAE74",
  warn: "#C96A48",
  danger: "rgba(190,60,45,0.9)",
  premium: "#7C3AED",
  premiumLight: "#8B5CF6",
  premiumText: "#5B21B6",
  surface: "#FFFFFF",
  card: "#FFFFFF",
  border: "rgba(184,134,47,0.25)",
  borderStrong: "rgba(184,134,47,0.4)",
  premiumBorder: "rgba(124,58,237,0.3)",
  text: "#1A1F2E",
  muted: "#5B6478",
  overlayWhite05: "rgba(0,0,0,0.03)",
  overlayWhite08: "rgba(0,0,0,0.05)",
  overlayGold10: "rgba(184,134,47,0.08)",
  overlayGold12: "rgba(184,134,47,0.10)",
  overlayGold15: "rgba(184,134,47,0.12)",
};

export const palettes = { dark, light };
export type ThemeMode = "dark" | "light";
export type Palette = typeof dark;

// Static default export — existing screens that still `import { colors }`
// directly keep working unchanged (always dark) until converted.
export const colors = dark;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

export const radius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  pill: 999,
};

export const fonts = {
  voice: undefined as string | undefined,
  sans: undefined as string | undefined,
};

export const layout = {
  phonePadding: spacing.lg,
  orbSize: 60,
};
