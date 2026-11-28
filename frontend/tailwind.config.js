/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F0F4F8',
          100: '#D9E2EC',
          200: '#BCCCDC',
          600: '#244B70',
          800: '#163A5F',
          900: '#0F2942',
        },
        leaf: {
          50: '#ECFDF3',
          100: '#D1FAE5',
          600: '#15803D',
          700: '#166534',
        },
      },
      fontFamily: {
        sans: [
          'Plus Jakarta Sans',
          'Noto Sans Tamil',
          'Noto Sans Devanagari',
          'Noto Sans Telugu',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
