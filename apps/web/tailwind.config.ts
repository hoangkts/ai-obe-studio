import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        // OBE Domain colors
        obe: {
          teal: "#25695c",
          "teal-strong": "#164b42",
          "teal-soft": "#eaf5f2",
          gold: "#a76f1d",
          "gold-soft": "#fdf5e6",
          red: "#a23b3b",
          "red-soft": "#fdf0f0",
        },
        studio: {
          blue: "#315f9f",
          "blue-soft": "#edf4ff",
          violet: "#6c4aa3",
          "violet-soft": "#f4efff",
          amber: "#b07d1a",
          "amber-soft": "#fff5df",
        },
        evidence: {
          green: "#2f7047",
          "green-soft": "#eaf6ef",
          ink: "#3d4960",
          "ink-soft": "#eef0f4",
          rose: "#984237",
          "rose-soft": "#fff0ef",
        },
        attainment: {
          blue: "#2f5d86",
          "blue-soft": "#eaf2f8",
          amber: "#9a681d",
          "amber-soft": "#fff4dc",
          rose: "#974040",
          "rose-soft": "#fff0ef",
        },
        ai: {
          violet: "#6c4aa3",
          "violet-soft": "#f4efff",
          "violet-border": "#d3c3f0",
        },
        quality: {
          amber: "#9a681d",
          "amber-soft": "#fff4dc",
          green: "#2f7047",
          "green-soft": "#eaf6ef",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        sm: "0 1px 2px rgba(0,0,0,0.05)",
        md: "0 4px 12px rgba(0,0,0,0.08)",
        lg: "0 8px 24px rgba(0,0,0,0.12)",
        xl: "0 16px 40px rgba(0,0,0,0.15)",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-out",
        "slide-in": "slideIn 0.25s ease-out",
        "spin-slow": "spin 3s linear infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-8px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
