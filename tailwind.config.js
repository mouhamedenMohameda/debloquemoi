/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // Palette du site web (globals.css)
      colors: {
        brand: { DEFAULT: "#5b4dff", dark: "#4a3df0", 2: "#00c2a8" },
        sun: "#ffb547",
        rose: "#ff6b8b",
        ink: "#14132b",
        muted: "#6b6a85",
        background: "#f6f5fb",
        field: "#f1f0f8",
        line: "rgba(20,19,43,0.07)",
      },
    },
  },
  plugins: [],
};
