import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        muted: "#6b7280",
        line: "#e5e7eb",
        accent: "#2563eb"
      },
      boxShadow: {
        soft: "0 12px 36px rgba(17, 24, 39, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
