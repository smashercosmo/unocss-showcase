import { base } from "@internal/vitest/configs/base";
import { defineConfig } from "vitest/config";

export default defineConfig({
  ...base,
  test: {
    ...base.test,
  },
});
