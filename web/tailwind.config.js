/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class', 'selector'],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        bangla: ['"Hind Siliguri"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}