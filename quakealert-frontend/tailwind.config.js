/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1B2A4A',
          light: '#2D4070',
          deep: '#0D1A30'
        },
        red: {
          DEFAULT: '#EF4444',
          light: 'rgba(239,68,68,0.15)'
        },
        orange: '#F97316',
        glass: {
          DEFAULT: 'rgba(255,255,255,0.88)',
          border: 'rgba(255,255,255,0.5)'
        }
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
      }
    },
  },
  plugins: [],
}