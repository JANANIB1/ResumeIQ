/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Neutral base — same scale, different poles for dark/light
        canvas: {
          dark: '#0a0a0a',
          light: '#ffffff',
        },
        surface: {
          dark: '#111111',
          light: '#f9f9f9',
        },
        border: {
          dark: '#1e1e1e',
          light: '#e5e5e5',
        },
        muted: {
          dark: '#6b6b6b',
          light: '#888888',
        },
        // Semantic aliases used in components
        accent: '#e8ff47',         // chartreuse — scores, primary CTA only
        'accent-dim': '#b8cc2e',   // hover state for accent
        danger: '#ff4444',
        warning: '#f5a623',
        success: '#22c55e',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        DEFAULT: '6px',
      },
      boxShadow: {
        'panel': '0 1px 3px 0 rgb(0 0 0 / 0.3)',
        'panel-light': '0 1px 3px 0 rgb(0 0 0 / 0.08)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        'spin-slow': 'spin-slow 1.4s linear infinite',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
        'shimmer': 'shimmer 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
