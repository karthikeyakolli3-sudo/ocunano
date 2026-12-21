/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#b15f2c",
          cyan: "#c97a4a",
          dark: "#f1f0ee",
          card: "#ffffff",
          accent: "#b15f2c",
          sage: "#8A9A7B"
        },
        slate: {
          50: "#020617",
          100: "#0f172a",
          200: "#1e293b",
          300: "#334155",
          400: "#475569",
          500: "#64748b",
          600: "#94a3b8",
          700: "#cbd5e1",
          800: "#e2e8f0",
          900: "#f1f5f9",
          950: "#f8fafc"
        }
      },
      fontFamily: {
        sans: ['Onest', 'sans-serif'],
        display: ['Onest', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
