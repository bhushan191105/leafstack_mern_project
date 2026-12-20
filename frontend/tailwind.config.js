/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        canvas: '#0b1020',
        surface: {
          DEFAULT: '#12192f',
          elevated: '#18213d',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(245, 158, 11, 0.2), 0 18px 40px -15px rgba(99, 102, 241, 0.35)',
        card: '0 10px 30px -15px rgba(0, 0, 0, 0.55)',
      },
    },
  },
  plugins: [],
};
