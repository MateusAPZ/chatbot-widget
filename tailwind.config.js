/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        chat: {
          bg: '#0b0f14',
          card: '#161f2e',
          bot: '#1a2332',
          user: '#005c4b',
          border: 'rgba(255, 255, 255, 0.08)',
          pill: '#002f26',
          pillBorder: 'rgba(16, 185, 129, 0.4)',
          input: '#0f141c',
        }
      }
    },
  },
  plugins: [],
}
