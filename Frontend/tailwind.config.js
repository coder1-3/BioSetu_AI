/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FAF8F5',
        forest: {
          DEFAULT: '#1E4D2B',
          light: '#2D6B3F',
          dark: '#163B20',
        },
        charcoal: '#1C1917',
      },
      fontFamily: {
        sans: [
          'Inter', 'system-ui', '-apple-system', 'Segoe UI',
          'Roboto', 'Helvetica Neue', 'Noto Sans', 'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
