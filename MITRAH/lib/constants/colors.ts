/**
 * Common color palette and gradient tokens for the application.
 * Centralized for consistency and easy reusability across components.
 */

export const BANNER_COLORS = {
  deepIndigo: "#2b2785",
  indigo: "#4338ca",
  royalBlue: "#1d4ed8",
  violet: "#7c3aed",
  cyan: "#0284c7",
  blue: "#3b82f6",
  electricIndigo: "#4f46e5",
  skyBlue: "#38bdf8",
  softBlue: "#93c5fd",
  amber: "#f59e0b",
  deepGold: "#78350f",
  bronzeGold: "#92400e",
  richGold: "#b45309",
  gold: "#d97706",
  warmGold: "#fbbf24",
  softGold: "#fde68a",
} as const;

export const BRAND_COLORS = {
  primary: "#4f46e5",
  primaryHover: "#4338ca",
  primaryLight: "#eef2ff",
  secondary: "#6366f1",
  accent: "#0284c7",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#f43f5e",
  background: "#f8fafc",
  card: "#ffffff",
} as const;

export const GRADIENTS = {
  bannerFlow: `linear-gradient(125deg, ${BANNER_COLORS.deepIndigo} 0%, ${BANNER_COLORS.indigo} 18%, ${BANNER_COLORS.royalBlue} 38%, ${BANNER_COLORS.violet} 58%, ${BANNER_COLORS.cyan} 78%, ${BANNER_COLORS.blue} 90%, ${BANNER_COLORS.indigo} 100%)`,
  auroraRadial: `radial-gradient(circle at 45% 45%, ${BANNER_COLORS.skyBlue} 0%, ${BRAND_COLORS.secondary} 35%, transparent 68%)`,
  goldBannerFlow: `linear-gradient(125deg, #0f172a 0%, #1e1b4b 35%, #312e81 68%, #1e1b4b 100%)`,
  goldAuroraRadial: `radial-gradient(circle at 45% 45%, ${BANNER_COLORS.softGold} 0%, ${BANNER_COLORS.amber} 35%, transparent 68%)`,
  purpleProgress: `linear-gradient(to right, ${BRAND_COLORS.primary}, ${BANNER_COLORS.blue}, #14b8a6)`,
  tealProgress: `linear-gradient(to right, #0d9488, #14b8a6, #2dd4bf)`,
} as const;

export type BannerColorKey = keyof typeof BANNER_COLORS;
export type BrandColorKey = keyof typeof BRAND_COLORS;
