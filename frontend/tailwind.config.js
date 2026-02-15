/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class', // This is the line that enables dark mode toggling
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // This tells Tailwind to scan your source files
  ],
  theme: {
    extend: {
      animation: {
        'gradient-morph': 'gradient-morph 8s ease infinite',
      },
      keyframes: {
        'gradient-morph': {
          '0%, 100%': {
            backgroundSize: '200% 200%',
            backgroundPosition: 'left center',
          },
          '50%': {
            backgroundSize: '200% 200%',
            backgroundPosition: 'right center',
          },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/line-clamp'),
  ],
}