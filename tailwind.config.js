/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        neonOrange: "#ff5500",
        toxicGreen: "#39ff14",
        electricBlue: "#0ff",
        darkPanel: "rgba(20, 20, 20, 0.6)",
        brutalBorder: "#ff5500",
      },
      boxShadow: {
        brutal: "4px 4px 0px 0px #ff5500",
      },
    },
  },
  plugins: [],
}
