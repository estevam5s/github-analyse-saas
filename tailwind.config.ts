import type { Config } from "tailwindcss";

/**
 * Design tokens do DESIGN.md (estética OpenCode — monospace creme).
 * Uma única fonte (mono), canvas creme, tinta quase-preta, ramp semântico Apple.
 */
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "canvas": "rgb(var(--gx-canvas) / <alpha-value>)",
        "ink": "rgb(var(--gx-ink) / <alpha-value>)",
        "ink-deep": "rgb(var(--gx-ink-deep) / <alpha-value>)",
        "charcoal": "rgb(var(--gx-charcoal) / <alpha-value>)",
        "body": "rgb(var(--gx-body) / <alpha-value>)",
        "mute": "rgb(var(--gx-mute) / <alpha-value>)",
        "stone": "rgb(var(--gx-stone) / <alpha-value>)",
        "ash": "rgb(var(--gx-ash) / <alpha-value>)",
        "surface-soft": "rgb(var(--gx-surface-soft) / <alpha-value>)",
        "surface-card": "rgb(var(--gx-surface-card) / <alpha-value>)",
        "surface-dark": "rgb(var(--gx-surface-dark) / <alpha-value>)",
        "surface-dark-elevated": "rgb(var(--gx-surface-dark-elevated) / <alpha-value>)",
        "hairline": "rgb(var(--gx-hairline) / <alpha-value>)",
        "hairline-strong": "rgb(var(--gx-hairline-strong) / <alpha-value>)",
        "accent": "rgb(var(--gx-accent) / <alpha-value>)",
        "accent-hover": "rgb(var(--gx-accent-hover) / <alpha-value>)",
        "accent-active": "rgb(var(--gx-accent-active) / <alpha-value>)",
        "danger": "rgb(var(--gx-danger) / <alpha-value>)",
        "danger-hover": "rgb(var(--gx-danger-hover) / <alpha-value>)",
        "warning": "rgb(var(--gx-warning) / <alpha-value>)",
        "success": "rgb(var(--gx-success) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["Inter Variable", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono Variable", "JetBrains Mono", "IBM Plex Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: {
        none: "0px",
        sm: "var(--gx-r-sm, 4px)",
        full: "9999px",
      },
      maxWidth: {
        content: "960px",
        frame: "1100px",
      },
      spacing: {
        section: "96px",
      },
      fontSize: {
        "display-xl": ["38px", { lineHeight: "1.5", fontWeight: "700" }],
        "heading-md": ["16px", { lineHeight: "1.5", fontWeight: "700" }],
        "body-md": ["16px", { lineHeight: "1.5" }],
        "caption-md": ["14px", { lineHeight: "2" }],
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        blink: { "0%,100%": { opacity: "1" }, "50%": { opacity: "0" } },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
        blink: "blink 1.1s step-end infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
