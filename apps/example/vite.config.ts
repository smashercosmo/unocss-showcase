import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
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
  };
});
