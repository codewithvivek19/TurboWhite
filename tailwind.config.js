/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#070404', ink: '#120807', ember: '#2a0b07', crimson: '#7d140d',
        blood: '#b3220f', turbo: '#ff5a1f', flame: '#f58220', amber: '#fcdf68',
        paper: '#f5efe6', mute: '#a99d95',
      },
      fontFamily: {
        sans: ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['Geist', 'ui-sans-serif', 'sans-serif'], // no monospace anywhere
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      letterSpacing: { tightest: '-0.055em' },
    },
  },
  plugins: [],
}
