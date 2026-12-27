/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        limestone: '#F5F2EB',
        ink: '#121211',
        brass: '#B89768',
        travertine: '#E6E0D4',
        espresso: '#161513',
        'ink-soft': '#4B4943',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: {
        arch: 'cubic-bezier(0.76, 0, 0.24, 1)',
        silk: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      screens: {
        '3xl': '1920px',
      },
    },
  },
  plugins: [],
};
