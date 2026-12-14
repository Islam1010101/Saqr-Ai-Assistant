/** @type {import('tailwindcss').Config} */
// Local Tailwind build (replaces the cdn.tailwindcss.com Play CDN script).
// Theme values are copied verbatim from the inline config that used to live
// in index.html so the rendered design does not change.
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './App.tsx',
    './index.tsx',
    './pages/**/*.tsx',
    './components/**/*.tsx',
    './src/**/*.tsx',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Tajawal', 'sans-serif'],
      },
      colors: {
        'uae-green': '#00732F',
        'uae-red': '#FF0000',
        'uae-black': '#000000',
        'brand-primary': '#00732F',
        'brand-secondary': '#D4AF37',
      },
    },
  },
  plugins: [],
};
