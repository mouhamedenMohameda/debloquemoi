/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // Palette BacUp « Énergie » (la même que le site, globals.css)
      colors: {
        brand: { DEFAULT: "#c2410c", dark: "#9a3412", 2: "#157f3b" },
        sun: "#ffd23f",
        rose: "#b42318",
        ink: "#1b1b1f",
        muted: "#5d6168",
        background: "#fff8ef",
        field: "#f6eee3",
        line: "rgba(27,27,31,0.07)",
      },
    },
  },
  plugins: [],
};
