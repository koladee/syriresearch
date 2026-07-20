import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0a1517",
        mist: "#eef8f4",
        tide: "#d8ede6",
        cyan: "#51c2ad",
        teal: "#245f59",
        accent: "#198579",
        accentSoft: "#7cd4c6",
        shell: "#f7fbf9",
      },
      fontFamily: {
        display: ["Georgia", "Times New Roman", "serif"],
        body: ["Segoe UI", "Helvetica Neue", "Arial", "sans-serif"],
      },
      boxShadow: {
        panel: "0 18px 60px rgba(15, 23, 32, 0.12)",
      },
      backgroundImage: {
        "hero-grid":
          "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};

export default config;
