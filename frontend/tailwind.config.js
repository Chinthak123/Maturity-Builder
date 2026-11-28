/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        paper: "rgb(var(--color-paper) / <alpha-value>)",
        mist: "rgb(var(--color-mist) / <alpha-value>)",
        teal: "#1E56F0",     // Cobalt blue
        manjal: "#B9FF2C",   // Acid lime highlight
        coral: "#B9FF2C",    // Acid lime accent
        rain: "rgb(var(--color-rain) / <alpha-value>)",
        care: "#E5484D",
      },
      fontFamily: {
        heading: ["Manjari", "Noto Sans Malayalam", "sans-serif"],
        body: ["Noto Sans Malayalam", "Inter", "sans-serif"],
      },
      borderRadius: { xl: "16px" },
    },
  },
  plugins: [],
};
