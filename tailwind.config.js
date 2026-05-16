/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Segoe UI"', "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        teal: {
          950: "#042f2e",
          900: "#0d4f4a",
          800: "#115e59",
        },
        gold: {
          400: "#f5c842",
          500: "#e5b82e",
        },
      },
    },
  },
  plugins: [],
};
