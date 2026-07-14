import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1A1D23',
        navy: {
          DEFAULT: '#1E2A44',
          50: '#F2F4F8',
          100: '#E4E8F0',
          600: '#2C3B5C',
          700: '#1E2A44',
          800: '#161F33',
        },
        teal: {
          DEFAULT: '#0F9B8E',
          50: '#EAF7F5',
          100: '#D2EFEB',
          500: '#0F9B8E',
          600: '#0C7F74',
        },
        clay: '#DC4C3E',
        amber: {
          DEFAULT: '#C98A2C',
          50: '#FBF3E6',
        },
        slate: {
          25: '#F9FAFB',
          50: '#F7F8FA',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(30, 42, 68, 0.06), 0 1px 6px rgba(30, 42, 68, 0.04)',
        panel: '0 8px 30px rgba(30, 42, 68, 0.12)',
      },
      borderRadius: {
        card: '10px',
      },
    },
  },
  plugins: [],
} satisfies Config
