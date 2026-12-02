import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "CALCULATOR_");

  return {
    plugins: [react()],
    server: {
      proxy: {
        "/api": env.CALCULATOR_PROXY_TARGET || "http://127.0.0.1:8080",
      },
    },
    test: {
      environment: "jsdom",
      setupFiles: "./src/testSetup.ts",
      coverage: {
        include: ["src/**/*.{ts,tsx}"],
        exclude: ["src/main.tsx", "src/testSetup.ts"],
        reporter: ["text", "html"],
      },
    },
  };
});
