// ─────────────────────────────────────────────────────────────────────────────
// Central Theme Architecture — Dynamic Theme Tokens & Semantic System
// Mirrors BusinessSahayata dashboardPalette for consistent LMS styling.
// ─────────────────────────────────────────────────────────────────────────────

export const dashboardPalette = {
  // Backgrounds & Surfaces
  page: "var(--color-bg)",
  shell: "var(--color-shell)",
  shellElevated: "var(--color-shell-elevated)",
  surface: "var(--color-surface)",
  surfaceAlt: "var(--color-surface-alt)",
  surfaceSoft: "var(--color-surface-soft)",

  // Borders
  border: "var(--color-border)",
  borderStrong: "var(--color-border-strong)",
  borderAccent: "var(--color-border-accent)",

  // Text
  text: "var(--color-text-primary)",
  textMuted: "var(--color-text-muted)",
  textSoft: "var(--color-text-secondary)",

  // Primary Accent & Brand
  accent: "var(--color-primary)",
  accentStrong: "var(--color-primary-hover)",
  accentSoft: "var(--color-primary-soft)",
  accentGlow: "var(--color-primary-glow)",

  // Semantic Status
  success: "var(--color-success)",
  successSoft: "var(--color-success-soft)",
  successBorder: "var(--color-success-border)",

  warning: "var(--color-warning)",
  warningSoft: "var(--color-warning-soft)",
  warningBorder: "var(--color-warning-border)",

  danger: "var(--color-error)",
  dangerSoft: "var(--color-error-soft)",
  dangerBorder: "var(--color-error-border)",

  info: "var(--color-info)",
  infoSoft: "var(--color-info-soft)",
  infoBorder: "var(--color-info-border)",
} as const;

export const dashboardHeroGradient =
  "linear-gradient(145deg, var(--color-surface-alt) 0%, var(--color-surface) 50%, var(--color-bg) 100%)";

export const dashboardHeroGradientLight =
  "linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)";
