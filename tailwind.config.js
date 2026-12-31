/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vinsup: {
          navy: '#123B70',
          'navy-dark': '#0D2C56',
          'navy-light': '#EBF1F8',
          red: '#C92535',
          'red-dark': '#A81D2B',
          'red-light': '#FDECEE',
          text: '#252525',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['"Times New Roman"', 'Times', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
