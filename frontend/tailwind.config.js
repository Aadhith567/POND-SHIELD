/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F5F7F5',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#0F231D',
          soft: '#3D544D',
          faint: '#7C8F89',
        },
        teal: {
          950: '#07211C',
          900: '#0B3D34',
          800: '#0E4E43',
          700: '#116054',
          600: '#14746A',
          500: '#1B8C7E',
          200: '#B9DED5',
          100: '#DCEEE9',
          50: '#F0F8F6',
        },
        clay: {
          700: '#9C4A22',
          600: '#C1622B',
          500: '#D97B45',
          100: '#F7E3D3',
        },
        amber: {
          700: '#8A6112',
          600: '#B4881F',
          500: '#D9A441',
          100: '#FBF0D9',
        },
        crimson: {
          700: '#7C2318',
          600: '#B23A2E',
          500: '#CE4C3E',
          100: '#F8DEDA',
        },
        line: '#DDE5E1',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 2px rgba(15,35,29,0.04), 0 8px 24px -12px rgba(15,35,29,0.12)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
