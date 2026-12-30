/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      colors: {
        linen: {
          50: '#FAF9F5',
          100: '#F3F1EA',
          200: '#E8E4D9',
          300: '#D6D1C3',
        },
        ink: {
          900: '#18211C',
          700: '#35403A',
          500: '#5C6762',
          400: '#84908A',
        },
        pine: {
          50: '#EFF5F1',
          100: '#DCEAE2',
          200: '#BAD6C6',
          300: '#8BB9A1',
          400: '#589779',
          500: '#347A5A',
          600: '#215E44',
          700: '#154734',
          800: '#103728',
          900: '#0D2A1F',
          950: '#0B1712',
        },
        harvest: {
          50: '#FCF5EE',
          100: '#F7E5D4',
          200: '#EFC9A7',
          400: '#DE8F4D',
          500: '#C86D2D',
          600: '#B05720',
          700: '#8E4318',
        },
        slate: {
          850: '#17201C',
        },
        brand: {
          50: '#EFF5F1',
          100: '#DCEAE2',
          200: '#BAD6C6',
          500: '#347A5A',
          600: '#215E44',
          700: '#154734',
          800: '#103728',
          900: '#0D2A1F',
        },
        // Remap dark-mode slate steps toward warm pine-obsidian neutrals for cohesion
      },
      boxShadow: {
        soft: '0 1px 2px rgba(24, 33, 28, 0.04), 0 4px 12px rgba(24, 33, 28, 0.04)',
        card: '0 2px 6px rgba(24, 33, 28, 0.04), 0 12px 28px rgba(24, 33, 28, 0.06)',
        lift: '0 10px 30px -10px rgba(21, 71, 52, 0.16)',
      },
    },
  },
  plugins: [],
}
