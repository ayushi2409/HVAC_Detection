import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    css: false,
    env: {
      // @nclarity/ui's barrel import throws at module-eval time without
      // this — a placeholder is enough, no chart in this feature renders.
      NEXT_PUBLIC_AG_CHARTS_LICENSE_KEY: "test-placeholder",
    },
  },
});
