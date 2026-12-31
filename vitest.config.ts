import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)), "@api": fileURLToPath(new URL("./api", import.meta.url)) } },
  // NestJS reads the types of constructors from the metadata of decorators.
  oxc: { jsx: { runtime: "automatic" }, decorator: { legacy: true, emitDecoratorMetadata: true } },
  test: {
    include: ["{api,src}/**/*.test.{ts,tsx}"],
    environment: "node",
    globalSetup: ["api/test/global-setup.ts"],
    maxWorkers: 3,
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
