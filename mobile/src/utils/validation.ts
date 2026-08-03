/**
 * Enhanced Input Validation Utilities for MultiLingo User System
 * Strong Validation Linked to Email & Password Rules
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export const validateFullName = (name: string): ValidationResult => {
  const trimmed = name ? name.trim() : "";
  if (!trimmed) {
    return { isValid: false, error: "Full name is required." };
  }
  const nameParts = trimmed.split(/\s+/);
  if (nameParts.length < 2) {
    return { isValid: false, error: "Please enter both your first and last name." };
  }
  if (!/^[a-zA-Z\s'-]+$/.test(trimmed)) {
    return { isValid: false, error: "Full name contains invalid characters." };
  }
  return { isValid: true };
};

export const validateEmail = (email: string): ValidationResult => {
  const trimmed = email ? email.trim().toLowerCase() : "";
  if (!trimmed) {
    return { isValid: false, error: "Email address is required." };
  }

  // Strict email regex pattern
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return { isValid: false, error: "Please enter a valid email address (e.g. user@domain.com)." };
  }

  // Common typo check
  const domain = trimmed.split("@")[1];
  if (domain && (domain.includes("gmal.com") || domain.includes("yaho.com"))) {
    return { isValid: false, error: "Please check your email domain spelling." };
  }

  return { isValid: true };
};

export const validatePassword = (password: string): ValidationResult => {
  if (!password) {
    return { isValid: false, error: "Password is required." };
  }
  if (password.length < 8) {
    return { isValid: false, error: "Password must be at least 8 characters long." };
  }
  if (!/[A-Z]/.test(password)) {
    return { isValid: false, error: "Password must contain at least one uppercase letter." };
  }
  if (!/[a-z]/.test(password)) {
    return { isValid: false, error: "Password must contain at least one lowercase letter." };
  }
  if (!/[0-9]/.test(password)) {
    return { isValid: false, error: "Password must contain at least one number." };
  }
  return { isValid: true };
};

export const validatePasswordMatch = (
  password: string,
  confirmPassword: string
): ValidationResult => {
  if (!confirmPassword) {
    return { isValid: false, error: "Please confirm your password." };
  }
  if (password !== confirmPassword) {
    return { isValid: false, error: "Passwords do not match." };
  }
  return { isValid: true };
};

export const sanitizeInput = (input: string): string => {
  if (!input) return "";
  return input.trim().replace(/[<>]/g, "");
};
