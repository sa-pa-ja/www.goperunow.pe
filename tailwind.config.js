const defaultTheme = require("tailwindcss/defaultTheme");
const plugin = require("tailwindcss/plugin");

module.exports = {
  content: ["./src/**/*.html", "./src/**/*.js", "./public/**/*.md"],
  theme: {
    extend: {
      screens: {
        ...defaultTheme.screens,
        xs: "375px", // Ultra-small screens (iPhone SE, etc.)
      },
      fontFamily: {
        circular: [
          "CircularPro-Book",
          "CircularPro-Medium",
          "CircularPro-Bold",
          "NewSpiritCondensed-Regular",
          "NewSpiritCondensed-Medium",
          "NewSpiritCondensed-Bold",
          "NewSpiritCondensed-SemiBold",
          "NewSpiritCondensed-Light",
          "NewSpirit-RegularCondensedItalic",
          "NewSpirit-MediumCondensedItalic",
          "NewSpirit-BoldCondensedItalic",
          "NewSpirit-SemiBoldCondensedItalic",
          "NewSpirit-LightCondensedItalic",
          "sans-serif",
        ],
      },
      colors: {
        primary: "#2b3a42",
        accent: "#eab308",
        secondary: "#f5f5f5",
      },
    },
  },
  plugins: [
    plugin(function ({ addBase, theme }) {
      addBase({
        html: {
          fontFamily: theme("fontFamily.circular").join(", "),
          color: theme("colors.primary"),
        },
        body: {
          fontFamily: theme("fontFamily.circular").join(", "),
        },
      });
    }),
  ],
};
