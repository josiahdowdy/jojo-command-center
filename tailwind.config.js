/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forge: {
          950: '#0d0b0a',
          900: '#141210',
          800: '#1c1916',
          700: '#2a2520',
          600: '#3d3730',
          500: '#54504a',
        },
        ember: {
          200: '#f0dca8',
          300: '#e8c87a',
          400: '#d4a853',
          500: '#c8a46e',
          600: '#b8864e',
          700: '#9a6e38',
          800: '#7a5428',
        },
        ash: {
          200: '#cdc5bc',
          300: '#a89f96',
          400: '#8a8078',
          500: '#6b6358',
          600: '#4d4740',
          700: '#342e28',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'Menlo', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        shake:          'shake 0.5s ease',
        'fade-up':      'fadeUp 0.8s ease forwards',
        'glow-pulse':   'glowPulse 3s ease-in-out infinite',
        'scanline':     'scanline 8s linear infinite',
        twinkle:        'twinkle var(--tw-duration, 3s) var(--tw-delay, 0s) ease-in-out infinite',
        'shoot':        'shoot var(--shoot-dur, 1.4s) var(--shoot-delay, 8s) ease-in infinite',
        'nebula-drift': 'nebulaDrift 18s ease-in-out infinite',
        'star-drift':   'starDrift var(--drift-dur, 20s) var(--drift-delay, 0s) linear infinite',
        'slide-up':     'slideUp 0.25s ease-out forwards',
      },
      keyframes: {
        slideUp: {
          '0%':   { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '15%, 55%': { transform: 'translateX(-5px)' },
          '35%, 75%': { transform: 'translateX(5px)' },
        },
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.5' },
          '50%':      { opacity: '1' },
        },
        scanline: {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.15', transform: 'scale(0.7)' },
          '50%':      { opacity: '1',    transform: 'scale(1.4)' },
        },
        shoot: {
          '0%':   { transform: 'translateX(0) translateY(0)',       opacity: '0'   },
          '3%':   { opacity: '0.95' },
          '100%': { transform: 'translateX(260px) translateY(55px)', opacity: '0'   },
        },
        nebulaDrift: {
          '0%, 100%': { transform: 'translate(0,    0)',    opacity: '0.18' },
          '30%':      { transform: 'translate(14px, -8px)', opacity: '0.32' },
          '65%':      { transform: 'translate(-9px,  5px)', opacity: '0.20' },
        },
        starDrift: {
          '0%':   { transform: 'translateY(0px)' },
          '50%':  { transform: 'translateY(-6px)' },
          '100%': { transform: 'translateY(0px)' },
        },
      },
    },
  },
  plugins: [],
}
