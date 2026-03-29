/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        ink: {
          50:  '#f0f1f5',
          100: '#e1e3eb',
          200: '#c3c7d7',
          300: '#a4abc3',
          400: '#858faf',
          500: '#66739b',
          600: '#515c7c',
          700: '#3d455d',
          800: '#282e3e',
          900: '#14171f',
          950: '#0a0c10',
        },
        accent: {
          50:  '#eef5ff',
          100: '#d9e9ff',
          200: '#bbcfff',
          300: '#8fb0ff',
          400: '#5e84ff',
          500: '#3a5eff',
          600: '#2040f5',
          700: '#1830e0',
          800: '#1929b5',
          900: '#1b298e',
          950: '#111855',
        },
        emerald: {
          400: '#34d399',
          500: '#10b981',
        },
        rose: {
          400: '#fb7185',
          500: '#f43f5e',
        },
        amber: {
          400: '#fbbf24',
          500: '#f59e0b',
        }
      },
      animation: {
        'fade-in':       'fadeIn 0.3s ease-out',
        'slide-up':      'slideUp 0.3s ease-out',
        'slide-in-right':'slideInRight 0.3s ease-out',
        'pulse-subtle':  'pulseSubtle 2s ease-in-out infinite',
        'theme-switch':  'themeSwitch 0.2s ease-out',
      },
      keyframes: {
        fadeIn:      { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp:     { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideInRight:{ from: { opacity: 0, transform: 'translateX(20px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        pulseSubtle: { '0%, 100%': { opacity: 1 }, '50%': { opacity: 0.7 } },
        themeSwitch: { from: { opacity: 0.7, transform: 'scale(0.97)' }, to: { opacity: 1, transform: 'scale(1)' } },
      },
    },
  },
  plugins: [],
}
