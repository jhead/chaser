import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/chase",
  plugins: [react({ babel: { plugins: ["@emotion/babel-plugin"] } })],
});
