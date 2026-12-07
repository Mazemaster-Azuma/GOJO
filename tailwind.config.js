/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        jp: ['"Noto Sans JP"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        ink: '#0a0a0b',
        ash: '#141416',
        mist: '#1c1c20',
        line: '#2a2a30',
        frost: '#dfe7f1',
        muted: '#8a8f98',
        cyan: '#7dd3fc',
        azure: '#38bdf8',
        violet: '#a78bfa',
        glow: '#c4b5fd',
      },
    },
  },
  plugins: [],
}
