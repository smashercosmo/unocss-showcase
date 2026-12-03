/// <reference types="vitest/config" />
import babel from "@rolldown/plugin-babel";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import path from "node:path";
import UnoCSS from "unocss/vite";
import { defineConfig } from "vite";

export default defineConfig(() => {
  return {
    plugins: [
      ...(process.env["STORYBOOK"] ? [] : [UnoCSS()]),
      /* cssVariablesToThemeObjectVitePlugin({
        sourceCssFilePath: "./src/tokens.css",
        outputTsFilePath: "./src/tokens.ts",
      }), */
      react(),
      babel({
        presets: [reactCompilerPreset()],
      }),
    ],
    test: {
      projects: [
        {
          extends: true,
          plugins: [
            // The plugin will run tests for the stories defined in your Storybook config
            // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
            storybookTest({
              configDir: path.join(import.meta.dirname, ".storybook"),
            }),
          ],
          test: {
            name: "storybook",
            browser: {
              enabled: true,
              headless: true,
              provider: playwright({}),
              instances: [{ browser: "chromium" as const }],
            },
          },
        },
      ],
    },
  };
});
