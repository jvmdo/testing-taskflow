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
    globals: true, // Allows using test functions (describe, it, expect) globally and enable RTL auto-cleanup
    environment: "jsdom", // Simulates a browser environment for DOM testing
    setupFiles: ["./src/test/setup.ts"], // Run a file before each test
    include: ["src/**/*.{test,spec}.{js,ts,tsx}"],
    exclude: ["**/e2e/**"], // Exclude specific files
    coverage: {
      provider: "v8", // Use v8 for coverage reports
      reporter: [
        "text", // Text output in your terminal
        "json", // JSON file for tooling
        "html", // An interactive HTML report to open in your browser.
      ],
    },
  },
});
