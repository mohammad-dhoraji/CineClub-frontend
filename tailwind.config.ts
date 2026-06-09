import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--background) / <alpha-value>)",
        onBackground: "rgb(var(--on-background) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        surfaceDim: "rgb(var(--surface-dim) / <alpha-value>)",
        surfaceBright: "rgb(var(--surface-bright) / <alpha-value>)",
        surfaceContainerLowest: "rgb(var(--surface-container-lowest) / <alpha-value>)",
        surfaceContainerLow: "rgb(var(--surface-container-low) / <alpha-value>)",
        surfaceContainer: "rgb(var(--surface-container) / <alpha-value>)",
        surfaceContainerHigh: "rgb(var(--surface-container-high) / <alpha-value>)",
        surfaceContainerHighest: "rgb(var(--surface-container-highest) / <alpha-value>)",
        onSurface: "rgb(var(--on-surface) / <alpha-value>)",
        onSurfaceVariant: "rgb(var(--on-surface-variant) / <alpha-value>)",
        outline: "rgb(var(--outline) / <alpha-value>)",
        outlineVariant: "rgb(var(--outline-variant) / <alpha-value>)",
        primary: "rgb(var(--primary) / <alpha-value>)",
        onPrimary: "rgb(var(--on-primary) / <alpha-value>)",
        secondary: "rgb(var(--secondary) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
        accentContainer: "rgb(var(--accent-container) / <alpha-value>)",
        onAccentContainer: "rgb(var(--on-accent-container) / <alpha-value>)",
        glass: "rgb(var(--glass-rgb) / <alpha-value>)",
        danger: "rgb(var(--danger) / <alpha-value>)"
      },
      fontFamily: {
        display: [
          "-apple-system",
          "BlinkMacSystemFont",
          "\"SF Pro Display\"",
          "\"SF Pro Text\"",
          "Inter",
          "sans-serif"
        ],
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "\"SF Pro Text\"",
          "\"SF Pro Display\"",
          "Inter",
          "sans-serif"
        ]
      },
      boxShadow: {
        ambient: "0 14px 40px rgba(0, 0, 0, 0.06)"
      },
      maxWidth: {
        content: "1280px"
      }
    }
  },
  plugins: []
};

export default config;
