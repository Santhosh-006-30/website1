/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        'xs': '480px',
      },
      maxWidth: {
        'site': '1200px',
      },
      colors: {
        navy: {
          DEFAULT: '#07111F',
          950: '#040812',
          900: '#07111F',
          800: '#0E1F38',
          700: '#152A4A',
        },
        gold: {
          DEFAULT: '#C9A961',
          light: '#E4C77B',
          hover: '#A88842',
          dark: '#9E7B34',
        },
        ivory: '#F5F1E8',
        mist: '#8E9DAE',
        lia: {
          bg: "#07111F",
          band: "#0E1F38",
          surface: "#152A4A",
          footer: "#040812",
          border: "rgba(245, 241, 232, 0.12)",
          text: "#F5F1E8",
          muted: "#8E9DAE",
          gold: "#C9A961",
          goldHover: "#A88842",
        }
      },
      fontFamily: {
        display: ["'Playfair Display'", "Georgia", "serif"],
        serif: ["'Playfair Display'", "Georgia", "serif"],
        heading: ["'Playfair Display'", "Georgia", "serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
        nav: ["'Poppins'", "'Inter'", "sans-serif"],
        label: ["'Poppins'", "'Inter'", "sans-serif"],
      },
    },
  },
  plugins: [],
};
