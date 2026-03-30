/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans:    ['DM Sans', 'sans-serif'],
        mono:    ['DM Mono', 'monospace'],
        display: ['Syne', 'sans-serif'],
      },
      colors: {
        brand: {
          bg:      '#FDF6ED',
          bg2:     '#FAF0E2',
          card:    '#FFFCF7',
          border:  '#E8D9C0',
          text:    '#2A1F0E',
          muted:   '#7A6548',
          accent:  '#D4520A',
          accent2: '#E8831A',
          green:   '#2C6E49',
          blue:    '#1A4A8A',
          red:     '#C0392B',
          warn:    '#E67E22',
          purple:  '#7B2D8B',
        },
      },
    },
  },
  plugins: [],
};
