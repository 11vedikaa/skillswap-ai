/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#14213D',
          light: '#1F2E52',
          dim: '#5C6570',
        },
        paper: {
          DEFAULT: '#F6F3EC',
          dark: '#ECE7DA',
        },
        marigold: {
          DEFAULT: '#F2A93B',
          dark: '#D6902A',
        },
        clay: {
          DEFAULT: '#C1502E',
          dark: '#A43F22',
        },
        sage: {
          DEFAULT: '#6B8F71',
          dark: '#547358',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      borderRadius: {
        card: '10px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(20,33,61,0.06), 0 8px 24px rgba(20,33,61,0.06)',
        lift: '0 4px 10px rgba(20,33,61,0.10), 0 16px 40px rgba(20,33,61,0.10)',
      },
      keyframes: {
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        ticker: 'ticker 32s linear infinite',
      },
    },
  },
  plugins: [],
};
