import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        gold: { 400: "#f0c040", 500: "#d4a017", 600: "#b8860b" },
        dungeon: {
          900: "#0a0a0f",
          800: "#111122",
          700: "#1a1a2e",
          600: "#252540",
        },
      },
    },
  },
  plugins: [],
};
export default config;
