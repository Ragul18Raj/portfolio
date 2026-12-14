/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'system-ui', 'sans-serif'],
        body: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      colors: {
        void: '#05050a',
        ink: '#0b0b14',
        star: '#f5f1e8',
        ember: '#ff8a3d',
        gold: '#ffc46b',
        ion: '#7cc4ff',
        nebula: '#9b5de5',
        dim: '#8d8ba6',
      },
    },
  },
  plugins: [],
};
