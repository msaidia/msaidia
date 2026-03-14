/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0a1020',
        panel: '#111a2f',
        accent: '#22c55e'
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(34,197,94,0.2), 0 8px 30px rgba(2,6,23,0.7)'
      }
    }
  },
  plugins: []
};
