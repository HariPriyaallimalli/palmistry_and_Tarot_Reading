/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cosmic: {
          dark: '#0a051b',      // Deep void background
          card: 'rgba(21, 11, 43, 0.7)', // Translucent dark glass
          purple: '#3b1d75',
          violet: '#7a22c4',
          gold: '#e0b230',       // Solar accents
          dust: '#a083db'       // Muted lilac text
        }
      },
      backgroundImage: {
        'cosmic-gradient': 'linear-gradient(135deg, #070212 0%, #150930 50%, #030107 100%)',
        'aurora-glow': 'radial-gradient(circle at top right, rgba(122, 34, 196, 0.15), transparent 50%)'
      },
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
        serif: ['Cinzel', 'serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(122, 34, 196, 0.2)',
        'glass-glow': '0 8px 32px 0 rgba(224, 178, 48, 0.15)'
      }
    },
  },
  plugins: [],
}
