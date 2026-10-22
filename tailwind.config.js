/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          darkest: "#07090e",
          primary: "#0b0f17",
          secondary: "#111724",
          tertiary: "#182133",
        },
        accent: {
          sage: "#94d2bd",
          gold: "#e9d8a6",
          lavender: "#c4b5fd",
          terracotta: "#ee9b00",
          cyan: "#70d6ff",
        },
      },
      fontFamily: {
        sans: ["Poppins", "sans-serif"],
      },
      maxWidth: {
        shell: "480px",
      },
      backdropBlur: {
        glass: "24px",
      },
    },
  },
  plugins: [],
};
