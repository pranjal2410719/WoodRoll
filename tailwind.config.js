/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        paper: '#f4f5f3',
        ink: '#101613',
        'ink-soft': '#5b6660',
      },
    },
  },
  plugins: [],
};