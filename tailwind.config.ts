import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Roxo inspirado na Hostinger (referência visual pedida pelo usuário em 04/12/2026).
        // Azul antigo: 50 #eff6ff, 100 #dbeafe, 500 #3b82f6, 600 #2563eb, 700 #1d4ed8 (ver git log).
        brand: {
          50: "#f4f0ff",
          100: "#ebe4ff",
          200: "#d5c8ff",
          300: "#b9a3ff",
          400: "#9671f5",
          500: "#7c52ec",
          600: "#673de6",
          700: "#5025d1",
          800: "#3c1aa3",
          900: "#2f1c6a",
        },
      },
    },
  },
  plugins: [],
};
export default config;
