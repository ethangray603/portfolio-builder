import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class", // 👈 enables dark mode
  content: ["./app/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
