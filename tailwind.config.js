/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        mist: "rgb(244 246 248 / <alpha-value>)",
        steel: "rgb(41 100 142 / <alpha-value>)",
        ink: "rgb(15 26 34 / <alpha-value>)",
        slate: {
          DEFAULT: "rgb(90 107 118 / <alpha-value>)",
          soft: "rgb(138 151 160 / <alpha-value>)",
        },
        blue: "rgb(41 100 142 / <alpha-value>)",
        gray: {
          DEFAULT: "rgb(90 107 118 / <alpha-value>)",
          100: "rgb(138 151 160 / <alpha-value>)",
          200: "rgb(197 206 212 / <alpha-value>)",
          300: "rgb(232 238 242 / <alpha-value>)",
        },
        zinc: "rgb(15 26 34 / <alpha-value>)",
      },
      fontFamily: {
        display: ['"Syne"', "system-ui", "sans-serif"],
        sans: ['"Manrope"', "system-ui", "sans-serif"],
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
    },
  },
  plugins: [],
};
