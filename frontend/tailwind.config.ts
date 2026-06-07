import type { Config } from "tailwindcss";
import { heroui } from "@heroui/theme";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: { extend: {} },
  darkMode: "class",
  plugins: [heroui()],
} satisfies Config;