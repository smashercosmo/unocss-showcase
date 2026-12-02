import "../src/tokens.css";
import type { Preset } from "unocss";

import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import { definePreview } from "@storybook/react-vite";
import { presetBoxComponent } from "@unocss-box-component/preset";
import initUnocssRuntime from "@unocss/runtime";
import addonHtml from "@whitespace/storybook-addon-html";

import { descriptors } from "#src/descriptors";
import { theme } from "#src/tokens";

await initUnocssRuntime({
  defaults: {
    theme,
    presets: [
      presetBoxComponent({
        components: ["Box", "Stack", "Grid"],
        descriptors,
      }) as Preset,
    ],
  },
});

export default definePreview({
  parameters: {
    controls: {
      expanded: true,
    },

    layout: "centered",

    docs: {
      codePanel: true,
    },

    html: {
      transform: (code: string) => {
        const parser = new DOMParser();
        const dom = parser.parseFromString(code, "text/html");
        const root = dom.documentElement.querySelector("[data-portal-root]");
        return root ? root.innerHTML : code;
      },
    },
  },

  addons: [addonA11y(), addonDocs(), addonHtml()],
});
