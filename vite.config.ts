/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    watch: {
      ignored: ["**/*.{test,spec}.{js,jsx,ts,tsx}", "**/*.md"],
    },
  },
  test: {
    globals: true, // Allows using test functions (describe, it, expect) globally
    environment: "jsdom", // Simulates a browser environment for DOM testing
    setupFiles: ["./src/test/setup.ts"], // Run a file before each test
    include: ["src/**/*.{test,spec}.{js,ts,tsx}"],
    exclude: ["**/e2e/**"], // Exclude specific files
    coverage: {
      provider: "v8", // Use v8 or istanbul for coverage reports
      reporter: ["text", "json", "html"], // Text output in your terminal
      // JSON file for tooling
      // An interactive HTML report to open in your browser.
    },
  },
});
