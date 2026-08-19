import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#FEF2F2", 100: "#FEE2E2", 200: "#FECACA",
          500: "#DC2626", 600: "#B91C1C", 700: "#991B1B", 900: "#7F1D1D"
        },
        ink: "#1F2937",
        muted: "#6B7280",
        surface: "#FAFAFA"
      }
    }
  },
  plugins: []
};
export default config;
