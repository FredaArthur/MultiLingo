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
  if (trimmed.length < 2) {
    return { isValid: false, error: "Full name must be at least 2 characters long." };
  }
  return { isValid: true };
};

export const validateEmail = (email: string): ValidationResult => {
  const trimmed = email ? email.trim().toLowerCase() : "";
  if (!trimmed) {
    return { isValid: false, error: "Email address is required." };
  }

  // Standard flexible RFC-compliant email regex pattern
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { isValid: false, error: "Please enter a valid email address (e.g. user@domain.com)." };
  }

  return { isValid: true };
};

export const validatePassword = (password: string): ValidationResult => {
  if (!password) {
    return { isValid: false, error: "Password is required." };
  }
  if (password.length < 6) {
    return { isValid: false, error: "Password must be at least 6 characters long." };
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
