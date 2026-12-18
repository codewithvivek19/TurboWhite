/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    screens: { sm: '640px', md: '768px', lg: '1024px', nav: '1100px', xl: '1280px', '2xl': '1536px' },
    extend: {
      colors: {
        void: '#070404', ink: '#120807', ember: '#2a0b07', crimson: '#7d140d',
        blood: '#b3220f', turbo: '#ff5a1f', flame: '#f58220', amber: '#fcdf68',
        paper: '#f5efe6', mute: '#a99d95',
        // ── light system (2026-12 redesign) ──
        bone: '#f6f0eb',      // page
        sand: '#eee6dd',      // quiet surface / alternate band
        line: '#e2d6cc',      // hairlines and borders
        coal: '#16100e',      // primary ink
        soft: '#5a4e47',      // secondary ink (7:1 on bone)
        faint: '#6f625a',     // meta ink (5:1 on bone)
        brand: { DEFAULT: '#f07004', hover: '#dc6402', deep: '#a84306', tint: '#fbe3cc' },
        night: '#16100e',     // dark bands: stage, footer
      },
      fontFamily: {
        sans: ['Schibsted Grotesk', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['Schibsted Grotesk', 'ui-sans-serif', 'sans-serif'], // no monospace anywhere
        brand: ['Turbo Display', 'Schibsted Grotesk', 'sans-serif'],
        display: ['Schibsted Grotesk', 'ui-sans-serif', 'sans-serif'],
      },
      letterSpacing: { tightest: '-0.055em' },
    },
  },
  plugins: [],
}
