import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        espresso: "#3B2314",
        "brown-mid": "#6B3F2A",
        tan: "#C49A6C",
        cream: "#FAF6F1",
        surface: "#FFFFFF",
        muted: "#8C7B72",
        ink: "#1C1412",
        status: {
          pending: "#B45309",
          process: "#2D6A4F",
          done: "#1B4332",
          rejected: "#7F1D1D",
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', "sans-serif"],
        body: ['"Inter"', "sans-serif"],
      },
      boxShadow: {
        warm: "0 1px 3px 0 rgba(59, 35, 20, 0.08), 0 1px 2px -1px rgba(59, 35, 20, 0.06)",
        "warm-md": "0 4px 6px -1px rgba(59, 35, 20, 0.08), 0 2px 4px -2px rgba(59, 35, 20, 0.05)",
        "warm-lg": "0 10px 15px -3px rgba(59, 35, 20, 0.08), 0 4px 6px -4px rgba(59, 35, 20, 0.04)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
      },
    },
  },
  plugins: [],
};
export default config;
