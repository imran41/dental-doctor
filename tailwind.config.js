/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        baltic:    '#05668d',
        teal:      '#028090',
        verdigris: '#00a896',
        mint:      '#02c39a',
        cream:     '#f0f3bd',
        primary: {
          50:  '#eefbf8',
          100: '#d2f5ec',
          200: '#a7eadb',
          300: '#67dbc4',
          400: '#02c39a',
          500: '#00a896',
          600: '#028090',
          700: '#05668d',
          800: '#044f6e',
          900: '#033c54',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
