import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  TextInputProps,
  ScrollView,
} from "react-native";
import { radius, spacing } from "../theme/theme";
import { useTheme } from "../context/ThemeContext";

/** Full-screen background wrapper, colored by the current theme. Wrap every screen's content in this. */
export function Screen({
  children,
  scroll = true,
  style,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
}) {
  const { colors } = useTheme();
  const Container = scroll ? ScrollView : View;
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Container
        style={[{ flex: 1 }, style]}
        contentContainerStyle={scroll ? { padding: spacing.xl, paddingBottom: spacing.xxl * 3, flexGrow: 1 } : undefined}
      >
        {children}
      </Container>
    </View>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <Text style={{ fontSize: 11, fontWeight: "500", letterSpacing: 1.2, color: colors.gold, textTransform: "uppercase", marginBottom: spacing.md }}>
      {children}
    </Text>
  );
}

export function PrimaryButton({
  title,
  onPress,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      style={[
        { backgroundColor: colors.gold, borderRadius: radius.md, paddingVertical: 14, alignItems: "center" },
        disabled && { opacity: 0.5 },
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
    >
      <Text style={{ color: colors.navy, fontSize: 15, fontWeight: "700" }}>{title}</Text>
    </TouchableOpacity>
  );
}

export function GhostButton({
  title,
  onPress,
  disabled,
  style,
  textStyle,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      style={[{ borderWidth: 1, borderColor: colors.borderStrong, borderRadius: radius.md, paddingVertical: 12, alignItems: "center" }, disabled && { opacity: 0.5 }, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
    >
      <Text style={[{ color: colors.gold, fontSize: 13, fontWeight: "600" }, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}

export function PremiumButton({ title, onPress }: { title: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      style={{ backgroundColor: colors.premium, borderRadius: radius.md, paddingVertical: 14, alignItems: "center" }}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Text style={{ color: "#fff", fontSize: 15, fontWeight: "700" }}>{title}</Text>
    </TouchableOpacity>
  );
}

export function Input(props: TextInputProps) {
  const { colors } = useTheme();
  return (
    <TextInput
      placeholderTextColor={colors.slate}
      style={[
        {
          backgroundColor: colors.overlayWhite08,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radius.sm,
          padding: 14,
          fontSize: 14,
          color: colors.text,
          marginBottom: spacing.sm,
        },
        props.style,
      ]}
      {...props}
    />
  );
}

export function Divider({ label = "or" }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginVertical: spacing.md }}>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.overlayWhite08 }} />
      <Text style={{ fontSize: 11, color: colors.slate }}>{label}</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.overlayWhite08 }} />
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        { backgroundColor: colors.overlayWhite05, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export { ThemedModal } from "./ThemedModal";
