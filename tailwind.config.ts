import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#e0f7ff",
          100: "#b3ecff",
          200: "#80e0ff",
          300: "#4dd4ff",
          400: "#26c9ff",
          500: "#00bfff",
          600: "#00a8e0",
          700: "#008fbf",
          800: "#00759e",
          900: "#005c7d",
        },
        accent: {
          50: "#f0e6ff",
          100: "#d4b3ff",
          200: "#b880ff",
          300: "#9c4dff",
          400: "#8526ff",
          500: "#6d00ff",
          600: "#5a00cc",
          700: "#4700a3",
          800: "#35007a",
          900: "#230052",
        },
        gaming: {
          dark: "#0a0b1e",
          darker: "#060714",
          card: "#111328",
          border: "#1e2140",
          cyan: "#00e5ff",
          green: "#39ff14",
          purple: "#7c3aed",
          pink: "#ff6bcb",
          red: "#ff4757",
        },
      },
      fontFamily: {
        orbitron: ["Orbitron", "sans-serif"],
        cairo: ["Cairo", "sans-serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "glass": "linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))",
      },
      boxShadow: {
        "neon-cyan": "0 0 20px rgba(0,229,255,0.3), 0 0 40px rgba(0,229,255,0.1)",
        "neon-green": "0 0 20px rgba(57,255,20,0.3), 0 0 40px rgba(57,255,20,0.1)",
        "neon-purple": "0 0 20px rgba(124,58,237,0.3), 0 0 40px rgba(124,58,237,0.1)",
        "glass": "0 8px 32px rgba(0,0,0,0.3)",
      },
      animation: {
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
        "float": "float 6s ease-in-out infinite",
        "scan": "scan 2s ease-in-out infinite",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 20px rgba(0,229,255,0.2)" },
          "100%": { boxShadow: "0 0 40px rgba(0,229,255,0.6), 0 0 60px rgba(0,229,255,0.2)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        scan: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [require("@tailwindcss/typography"), require("@tailwindcss/aspect-ratio")],
};
export default config;
