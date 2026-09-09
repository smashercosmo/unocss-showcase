import { defineMain } from "@storybook/react-vite/node";

export default defineMain({
  staticDirs: [{ from: "../node_modules/@unocss/runtime", to: "/unocss-runtime" }],
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-docs", "@whitespace/storybook-addon-html"],
  framework: "@storybook/react-vite",
  features: {
    sidebarOnboardingChecklist: false,
    experimentalDocgenServer: true,
    experimentalReactComponentMeta: true,
    changeDetection: true,
    componentsManifest: true,
  },
});
