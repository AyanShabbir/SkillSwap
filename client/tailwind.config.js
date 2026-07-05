/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // SkillSwap palette — warm and community-feeling, not corporate
        sage: {
          50:  '#f2f7f2',
          100: '#e0ede0',
          200: '#c2dbc3',
          300: '#97c099',
          400: '#68a16b',
          500: '#4a8550',
          600: '#386a3e',
          700: '#2d5432',
          800: '#26432a',
          900: '#203824',
        },
        clay: {
          50:  '#fdf5f0',
          100: '#fae8db',
          200: '#f4cfb7',
          300: '#ecad87',
          400: '#e28456',
          500: '#d96530',
          600: '#c44e22',
          700: '#a33c1c',
          800: '#83301c',
          900: '#6b291a',
        },
        sand: {
          50:  '#fafaf7',
          100: '#f5f4ee',
          200: '#ebe8d9',
          300: '#ddd8be',
          400: '#ccc49e',
          500: '#bbb082',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};