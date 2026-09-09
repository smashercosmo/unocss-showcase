import { defineConfig } from "vitest/config";

export const base = defineConfig({
  test: {
    reporters: ["default", "blob"],
    outputFile: {
      blob: "coverage/blob/report.json",
    },
    coverage: {
      provider: "istanbul",
      enabled: true,
    },
  },
});
