/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./main.js",
  ],
  theme: {
    extend: {
      colors: {
        themeBg: "var(--color-bg)",
        themePanel: "var(--color-panel)",
        themeAccent: "var(--color-accent)",
        themeAccentHover: "var(--color-accent-hover)",
        themeText: "var(--color-text)",
        themeTextSecondary: "var(--color-text-secondary)",
      },
      fontFamily: {
        sans: ['Inter', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
