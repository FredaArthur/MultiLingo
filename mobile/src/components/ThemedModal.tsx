import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import { modalTheme, radius } from "../theme/theme";

export type ModalVariant = "correct" | "wrong" | "info" | "confirm";

export interface ThemedModalProps {
  visible: boolean;
  onClose: () => void;
  variant?: ModalVariant;
  title: string;
  subtitle?: string;
  correctAnswerText?: string;
  explanation?: string;
  primaryButtonText?: string;
  onPrimaryPress?: () => void;
  secondaryButtonText?: string;
  onSecondaryPress?: () => void;
  children?: React.ReactNode;
  cardStyle?: ViewStyle;
}

export const ThemedModal: React.FC<ThemedModalProps> = ({
  visible,
  onClose,
  variant = "info",
  title,
  subtitle,
  correctAnswerText,
  explanation,
  primaryButtonText = "Continue",
  onPrimaryPress,
  secondaryButtonText,
  onSecondaryPress,
  children,
  cardStyle,
}) => {
  const { colors } = useTheme();
  const styles = makeStyles(colors, variant);
  const variantConfig = modalTheme.variants[variant];

  const handlePrimary = () => {
    if (onPrimaryPress) {
      onPrimaryPress();
    } else {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={[styles.card, cardStyle]}>
              {/* Variant Icon Badge */}
              <View style={styles.iconContainer}>
                <Ionicons
                  name={variantConfig.icon as any}
                  size={36}
                  color={variantConfig.accentColor}
                />
              </View>

              {/* Title & Subtitle */}
              <Text style={styles.title}>{title}</Text>
              {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

              {/* Wrong Answer Specific Indicator */}
              {variant === "wrong" && correctAnswerText && (
                <View style={styles.wrongAnswerBox}>
                  <Text style={styles.wrongAnswerLabel}>Correct Answer:</Text>
                  <Text style={styles.wrongAnswerValue}>{correctAnswerText}</Text>
                </View>
              )}

              {/* Optional Explanation */}
              {explanation && (
                <View style={styles.explanationBox}>
                  <Ionicons name="bulb-outline" size={16} color={colors.gold} />
                  <Text style={styles.explanationText}>{explanation}</Text>
                </View>
              )}

              {/* Custom Children */}
              {children}

              {/* Action Buttons */}
              <View style={styles.buttonGroup}>
                {secondaryButtonText && (
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={onSecondaryPress || onClose}
                  >
                    <Text style={styles.secondaryBtnText}>
                      {secondaryButtonText}
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity style={styles.primaryBtn} onPress={handlePrimary}>
                  <Text style={styles.primaryBtnText}>{primaryButtonText}</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={16}
                    color={variant === "wrong" ? "#FFFFFF" : colors.navy}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

function makeStyles(colors: any, variant: ModalVariant) {
  const variantConfig = modalTheme.variants[variant];

  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: "center",
      alignItems: "center",
      padding: 24,
    },
    card: {
      width: "100%",
      maxWidth: 380,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: modalTheme.borderWidth,
      borderColor: variantConfig.borderColor,
      padding: 24,
      alignItems: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.35,
      shadowRadius: 20,
      elevation: modalTheme.shadowElevation,
    },
    iconContainer: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: variantConfig.bgColor,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 16,
      borderWidth: 1,
      borderColor: variantConfig.borderColor,
    },
    title: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
      textAlign: "center",
      marginBottom: 6,
    },
    subtitle: {
      fontSize: 14,
      color: colors.textMuted,
      textAlign: "center",
      marginBottom: 16,
      lineHeight: 20,
    },
    wrongAnswerBox: {
      width: "100%",
      backgroundColor: colors.dangerBg,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: "rgba(238, 93, 80, 0.3)",
      padding: 14,
      marginVertical: 10,
      alignItems: "center",
    },
    wrongAnswerLabel: {
      fontSize: 11,
      fontWeight: "700",
      color: colors.danger,
      textTransform: "uppercase",
      letterSpacing: 0.8,
      marginBottom: 4,
    },
    wrongAnswerValue: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
      textAlign: "center",
    },
    explanationBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: colors.overlayWhite05,
      borderRadius: radius.sm,
      padding: 10,
      marginVertical: 6,
    },
    explanationText: {
      flex: 1,
      fontSize: 12,
      color: colors.slate,
      lineHeight: 16,
    },
    buttonGroup: {
      flexDirection: "row",
      gap: 12,
      marginTop: 20,
      width: "100%",
    },
    primaryBtn: {
      flex: 1,
      height: 48,
      borderRadius: radius.md,
      backgroundColor:
        variant === "wrong"
          ? colors.danger
          : variant === "correct"
          ? colors.success
          : colors.gold,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 8,
    },
    primaryBtnText: {
      fontSize: 15,
      fontWeight: "700",
      color: variant === "wrong" ? "#FFFFFF" : colors.navy,
    },
    secondaryBtn: {
      flex: 1,
      height: 48,
      borderRadius: radius.md,
      backgroundColor: colors.overlayWhite08,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
    },
    secondaryBtnText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.textMuted,
    },
  });
}
