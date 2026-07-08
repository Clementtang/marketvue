/**
 * Toast notification colors
 */
export const TOAST_COLORS = {
  success: {
    bg: "#10b981",
    bgLight: "#d1fae5",
    text: "#ffffff",
    textLight: "#065f46",
    icon: "#ffffff",
    iconLight: "#10b981",
  },
  error: {
    bg: "#ef4444",
    bgLight: "#fee2e2",
    text: "#ffffff",
    textLight: "#991b1b",
    icon: "#ffffff",
    iconLight: "#ef4444",
  },
  warning: {
    bg: "#f59e0b",
    bgLight: "#fef3c7",
    text: "#ffffff",
    textLight: "#92400e",
    icon: "#ffffff",
    iconLight: "#f59e0b",
  },
  info: {
    bg: "#3b82f6",
    bgLight: "#dbeafe",
    text: "#ffffff",
    textLight: "#1e40af",
    icon: "#ffffff",
    iconLight: "#3b82f6",
  },
} as const;

export type ToastType = keyof typeof TOAST_COLORS;
