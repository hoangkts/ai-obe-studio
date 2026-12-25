import { defineConfig } from "vitest/config";
import { resolve } from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@ai-obe/shared": resolve(__dirname, "../../packages/shared/src/index.ts")
    }
  },
  test: {
    environment: "node",
    globals: true,
    include: ["test/**/*.ts"]
  }
});
