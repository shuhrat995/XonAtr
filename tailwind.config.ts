import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
  "colors": {
    "secondary-fixed-dim": "#d3c6a3",
    "on-tertiary-container": "#fffbff",
    "inverse-surface": "#2e3134",
    "tertiary-fixed": "#ffdea5",
    "on-secondary": "#ffffff",
    "tertiary-fixed-dim": "#e9c178",
    "primary-container": "#7b7462",
    "surface-dim": "#d8dade",
    "on-primary": "#ffffff",
    "background": "#f8f9fd",
    "inverse-on-surface": "#eff1f4",
    "surface-bright": "#f8f9fd",
    "on-surface-variant": "#4a463e",
    "surface-container-lowest": "#ffffff",
    "on-tertiary-fixed": "#271900",
    "inverse-primary": "#cfc6b0",
    "secondary": "rgb(var(--color-secondary-rgb) / <alpha-value>)",
    "surface-container-high": "#e7e8ec",
    "on-error-container": "#93000a",
    "surface-tint": "rgb(var(--color-primary-rgb) / <alpha-value>)",
    "surface-variant": "#e1e2e6",
    "on-secondary-fixed": "#211b05",
    "on-primary-container": "#fffbff",
    "surface-container": "#eceef2",
    "on-tertiary-fixed-variant": "#5d4202",
    "surface": "#f8f9fd",
    "surface-container-highest": "#e1e2e6",
    "outline-variant": "#ccc6ba",
    "error-container": "#ffdad6",
    "on-primary-fixed": "#1f1b0e",
    "primary-fixed-dim": "#cfc6b0",
    "primary": "rgb(var(--color-primary-rgb) / <alpha-value>)",
    "on-secondary-fixed-variant": "#4f462c",
    "on-surface": "#191c1f",
    "on-primary-fixed-variant": "#4c4636",
    "error": "#ba1a1a",
    "on-background": "#191c1f",
    "surface-container-low": "#f2f3f7",
    "on-error": "#ffffff",
    "outline": "#7b776d",
    "on-secondary-container": "#6d6447",
    "tertiary-container": "rgb(var(--color-accent-rgb) / <alpha-value>)",
    "on-tertiary": "#ffffff",
    "secondary-fixed": "#efe2bd",
    "secondary-container": "#efe2bd",
    "primary-fixed": "#ebe2cb",
    "tertiary": "rgb(var(--color-accent-rgb) / <alpha-value>)"
  },
  "borderRadius": {
    "DEFAULT": "0.125rem",
    "lg": "0.25rem",
    "xl": "0.5rem",
    "full": "0.75rem"
  },
  "spacing": {
    "space-sm": "0.5rem",
    "space-md": "1rem",
    "space-xs": "0.25rem",
    "margin-desktop": "4rem",
    "gutter-desktop": "2.5rem",
    "space-lg": "1.75rem",
    "margin": "1.25rem",
    "space-xl": "3rem",
    "gutter": "1.5rem"
  },
  "fontFamily": {
    "headline-md": [
      "Playfair Display"
    ],
    "body-lg": [
      "Plus Jakarta Sans"
    ],
    "label-caps": [
      "Plus Jakarta Sans"
    ],
    "headline-lg": [
      "Playfair Display"
    ],
    "body-sm": [
      "Plus Jakarta Sans"
    ],
    "display-hero-mobile": [
      "Playfair Display"
    ],
    "label-md": [
      "Plus Jakarta Sans"
    ],
    "label-sm": [
      "Plus Jakarta Sans"
    ],
    "headline-lg-mobile": [
      "Playfair Display"
    ],
    "headline-sm": [
      "Playfair Display"
    ],
    "body-md": [
      "Plus Jakarta Sans"
    ],
    "display-hero": [
      "Playfair Display"
    ],
    "title-editorial": [
      "Playfair Display"
    ]
  },
  "fontSize": {
    "headline-md": [
      "28px",
      {
        "lineHeight": "36px",
        "fontWeight": "400"
      }
    ],
    "body-lg": [
      "17px",
      {
        "lineHeight": "28px",
        "fontWeight": "400"
      }
    ],
    "label-caps": [
      "11px",
      {
        "lineHeight": "16px",
        "letterSpacing": "0.15em",
        "fontWeight": "600"
      }
    ],
    "headline-lg": [
      "40px",
      {
        "lineHeight": "48px",
        "fontWeight": "400"
      }
    ],
    "body-sm": [
      "13px",
      {
        "lineHeight": "20px",
        "fontWeight": "400"
      }
    ],
    "display-hero-mobile": [
      "36px",
      {
        "lineHeight": "44px",
        "letterSpacing": "-0.01em",
        "fontWeight": "400"
      }
    ],
    "label-md": [
      "13px",
      {
        "lineHeight": "18px",
        "letterSpacing": "0.04em",
        "fontWeight": "500"
      }
    ],
    "label-sm": [
      "11px",
      {
        "lineHeight": "16px",
        "letterSpacing": "0.06em",
        "fontWeight": "500"
      }
    ],
    "headline-lg-mobile": [
      "28px",
      {
        "lineHeight": "36px",
        "fontWeight": "400"
      }
    ],
    "headline-sm": [
      "22px",
      {
        "lineHeight": "30px",
        "fontWeight": "500"
      }
    ],
    "body-md": [
      "15px",
      {
        "lineHeight": "24px",
        "fontWeight": "400"
      }
    ],
    "display-hero": [
      "56px",
      {
        "lineHeight": "64px",
        "letterSpacing": "-0.01em",
        "fontWeight": "400"
      }
    ],
    "title-editorial": [
      "18px",
      {
        "lineHeight": "26px",
        "letterSpacing": "0.02em",
        "fontWeight": "500"
      }
    ]
  }
},
  },
  plugins: [],
};

export default config;
