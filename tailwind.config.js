/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        milk: '#FFFFFF',
        steel: { DEFAULT: '#EEF0F2', line: '#D9DDE1' },
        espresso: { DEFAULT: '#24170F', soft: '#5E524A' },
        red: { DEFAULT: '#D91A2A', deep: '#B5121F' },
        matcha: '#6F8F3A',
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Impact', 'sans-serif'],
        marker: ['"Permanent Marker"', 'cursive'],
        // Brand handwriting font. Drop the licensed file at public/fonts/hate-your-writing.woff2
        // and it takes over automatically; Permanent Marker stands in until then.
        hand: ['"Hate Your Writing"', '"Permanent Marker"', 'cursive'],
        sans: ['Archivo', 'system-ui', 'sans-serif'],
      },
      maxWidth: { site: '1200px', prose: '62ch' },
    },
  },
  plugins: [],
}
