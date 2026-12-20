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
          blue: "#698BE0",
          cyan: "#38BDF8",
          dark: "#030712",
          card: "#0F172A",
          accent: "#22D3EE"
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['InterBold', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
