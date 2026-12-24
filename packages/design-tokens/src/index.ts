/**
 * Design tokens shared by the website (via theme.css) and, later, the mobile app.
 * Keep values in sync with theme.css.
 */
export const colors = {
  brand: {
    50: "#eff4ff",
    100: "#dbe6fe",
    200: "#bfd3fe",
    300: "#93b4fd",
    400: "#608dfa",
    500: "#3b6bf5",
    600: "#1f4fd1",
    700: "#1a40ad",
    800: "#1b378a",
    900: "#1c326f",
    950: "#142147",
  },
  ink: "#0f172a",
  inkSoft: "#334155",
  inkMuted: "#64748b",
  line: "#e2e8f0",
  canvas: "#f5f7fb",
  surface: "#ffffff",
  success: "#15803d",
  successSoft: "#ecfdf3",
  warning: "#b45309",
  warningSoft: "#fff8eb",
  danger: "#b91c1c",
  dangerSoft: "#fef2f2",
  accent: "#f59e0b",
  accentSoft: "#fff7e6",
  whatsapp: "#16a34a",
} as const;

export const radius = { sm: 6, md: 10, lg: 12, card: 16, pill: 999 } as const;

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 6: 24, 8: 32, 12: 48 } as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
} as const;

/** Minimum touch target in dp/px. Driver screens use the larger value. */
export const touchTarget = { default: 44, driver: 56 } as const;

export const tokens = { colors, radius, space, fontSize, touchTarget } as const;
export type Tokens = typeof tokens;
