/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: {
          dark: '#121212',
          light: '#f8f9fa',
          panel: '#1e1e1e',
          border: '#2e2e2e',
        }
      },
      fontFamily: {
        hand: ['Caveat', 'Virgil', 'Segoe Print', 'Comic Sans MS', 'cursive', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
