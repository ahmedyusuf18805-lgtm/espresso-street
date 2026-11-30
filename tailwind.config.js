/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        red: { DEFAULT: '#D91A2A', dark: '#A8121F', light: '#F04A57' },
        asphalt: { DEFAULT: '#111111', 2: '#1A1A1A', 3: '#262422' },
        cream: { DEFAULT: '#FDFBF7', 2: '#F5EFEB', 3: '#EBE2D6' },
        mustard: { DEFAULT: '#EBB338', dark: '#C9921A' },
        steel: '#E2E8F0',
        ink: { muted: '#6B625B' },
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Impact', 'sans-serif'],
        script: ['Caveat', '"Patrick Hand"', 'cursive'],
        marker: ['"Permanent Marker"', 'Caveat', 'cursive'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        polaroid: '0 1px 2px rgba(0,0,0,.08), 0 18px 40px -18px rgba(17,17,17,.45)',
        push: '0 6px 0 0 rgba(0,0,0,.35)',
        'push-sm': '0 3px 0 0 rgba(0,0,0,.35)',
      },
      maxWidth: { site: '1240px' },
    },
  },
  plugins: [],
}
