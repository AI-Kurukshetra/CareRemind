import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./modules/**/*.{ts,tsx}",
    "./emails/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17212b",
        mist: "#f3f7f5",
        pine: "#1f6f5f",
        sage: "#9bc9b8",
        alert: "#d95d39",
        gold: "#d6a748"
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui"],
        display: ["var(--font-display)", "ui-serif", "Georgia"]
      },
      boxShadow: {
        panel: "0 18px 60px -30px rgba(23, 33, 43, 0.35)"
      }
    }
  },
  plugins: []
};

export default config;
