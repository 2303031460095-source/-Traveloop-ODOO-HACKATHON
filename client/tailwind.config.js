/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7ff',
          100: '#d6ecff',
          200: '#b7dcff',
          300: '#7fc6ff',
          400: '#3aa7ff',
          500: '#0a84ff',
          600: '#0073e6',
          700: '#0062c2',
          800: '#004a8f',
          900: '#00346f',
        },
      },
      boxShadow: {
        soft: '0 10px 30px rgba(0,0,0,0.12)',
      },
    },
  },
  plugins: [],
};

