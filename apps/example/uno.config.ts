import { presetBoxComponent } from "@unocss-box-component/preset";
import url from "node:url";
import { defineConfig } from "unocss";

import { descriptors } from "#src/descriptors";
import { theme } from "#src/tokens";

export default defineConfig({
  configDeps: [
    url.fileURLToPath(import.meta.resolve("#src/tokens")),
    url.fileURLToPath(import.meta.resolve("#src/descriptors")),
  ],
  theme,
  presets: [
    presetBoxComponent({
      components: ["Box", "Stack", "Grid"],
      descriptors,
      safelist: [descriptors.colors],
    }),
  ],
});
