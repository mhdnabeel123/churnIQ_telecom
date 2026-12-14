/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#070A14',
          900: '#0B1020',
          850: '#10172B',
          800: '#151E36',
          700: '#1E2A4A',
        },
        accent: {
          purple: '#8B5CF6',
          blue: '#3B82F6',
          cyan: '#06B6D4',
        },
        border: 'rgba(148, 163, 184, 0.14)',
        background: '#0B1020',
        foreground: '#F8FAFC',
        muted: {
          DEFAULT: '#151E36',
          foreground: '#94A3B8',
        },
        card: {
          DEFAULT: 'rgba(16, 23, 43, 0.72)',
          foreground: '#F8FAFC',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(2, 6, 23, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
        glow: '0 0 24px rgba(139, 92, 246, 0.25), 0 0 48px rgba(59, 130, 246, 0.15)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

