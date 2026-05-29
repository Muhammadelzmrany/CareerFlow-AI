import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17202a",
        paper: "#f7f8f3",
        brand: "#1d7a6b",
        accent: "#d86f45",
        line: "#d9ded6",
        moss: "#6d7f55",
        sky: "#2f6f9f",
        warning: "#bd7a23",
        danger: "#b94747",
        success: "#227a52"
      },
      boxShadow: {
        panel: "0 18px 45px rgba(23, 32, 42, 0.08)",
        soft: "0 10px 26px rgba(23, 32, 42, 0.06)"
      }
    }
  },
  plugins: []
};

export default config;
