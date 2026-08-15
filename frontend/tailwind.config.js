/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#8B5CF6',
        secondary: '#EC4899',
        dark: '#0F0F1A',
        card: '#1A1A2E',
        success: '#10B981',
        danger: '#EF4444'
      }
    },
  },
  plugins: [],
}