import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";
import containerQueries from "@tailwindcss/container-queries";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1D4ED8",
        "primary-hover": "#0039B5",
        "on-primary": "#FFFFFF",
        "primary-container": "#EFEFFF",
        "on-primary-container": "#002682",
        surface: "#FFFFFF",
        "surface-container-low": "#F8FAFC",
        "surface-container": "#F1F5F9",
        "surface-container-high": "#E2E8F0",
        "on-surface": "#0B1C30",
        "on-surface-variant": "#505F76",
        outline: "#E2E8F0",
        "outline-variant": "#68788F",
        error: "#BF0715",
        "on-error": "#FFFFFF",
        "error-container": "#FFEDEA",
        "on-error-container": "#690005",
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "8px",
        md: "10px",
        lg: "12px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        "section-md": "48px",
        "section-lg": "64px",
        "page-margin": "24px",
        "18": "4.5rem",
      },
      fontFamily: {
        display: ['var(--font-red-hat-text)', '"Red Hat Text"', "sans-serif"],
        headline: ['var(--font-red-hat-text)', '"Red Hat Text"', "sans-serif"],
        title: ['var(--font-instrument-sans)', '"Instrument Sans"', "sans-serif"],
        body: ['var(--font-instrument-sans)', '"Instrument Sans"', "sans-serif"],
        label: ['var(--font-instrument-sans)', '"Instrument Sans"', "sans-serif"],
        mono: ['var(--font-source-code-pro)', '"Source Code Pro"', "monospace"],
      },
      fontSize: {
        "display-lg": [
          "48px",
          { lineHeight: "54px", letterSpacing: "-0.5px", fontWeight: "600" },
        ],
        "display-lg-mobile": [
          "32px",
          { lineHeight: "38px", letterSpacing: "-0.25px", fontWeight: "600" },
        ],
        "headline-lg": [
          "36px",
          { lineHeight: "44px", letterSpacing: "-0.35px", fontWeight: "600" },
        ],
        "headline-lg-mobile": [
          "28px",
          { lineHeight: "34px", letterSpacing: "-0.25px", fontWeight: "600" },
        ],
        "headline-md": [
          "28px",
          { lineHeight: "34px", letterSpacing: "-0.25px", fontWeight: "600" },
        ],
        "headline-sm": [
          "22px",
          { lineHeight: "28px", letterSpacing: "-0.15px", fontWeight: "600" },
        ],
        "title-lg": [
          "18px",
          { lineHeight: "26px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "title-md": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "body-lg": [
          "18px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "15px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-sm": [
          "13px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "label-lg": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0.1px", fontWeight: "600" },
        ],
        "label-md": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.2px", fontWeight: "600" },
        ],
        "mono-sm": [
          "11px",
          { lineHeight: "16px", letterSpacing: "0.2px", fontWeight: "500" },
        ],
      },
      transitionDuration: {
        "state-change": "150ms",
        "surface-enter": "200ms",
      },
      transitionDelay: {
        "state-change": "0ms",
        "surface-enter": "0ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [forms, containerQueries],
};

export default config;
