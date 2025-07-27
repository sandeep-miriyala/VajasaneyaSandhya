/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        background: '#fff8e1',      // Cream
        foreground: '#4e342e',      // Earthy brown
        primaryTemple: '#b71c1c',   // Deep red for headings/buttons
        accentTemple: '#fdd835',    // Yellow for hover/focus
      },
    },
  },
  plugins: [],
}
