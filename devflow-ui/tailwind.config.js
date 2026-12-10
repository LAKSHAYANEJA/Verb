/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        verb: {
          black: '#121213',
          surface: '#1A1A1F',
          card: '#232329',
          cream: '#F3EFE0',
          parchment: '#FAF8F2',
          periwinkle: '#5B5CE6',
          indigo: '#4B4CD4',
          lime: '#E2F474',
          pink: '#F49AC1',
        },
        primary: {
          50: '#EEF0FF',
          100: '#DDE0FF',
          500: '#5B5CE6',
          600: '#4B4CD4',
          700: '#3C3DB8',
        },
      },
      borderRadius: {
        pill: '9999px',
      },
    },
  },
  plugins: [],
};
