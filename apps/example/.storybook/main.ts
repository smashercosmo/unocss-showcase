import { defineMain } from "@storybook/react-vite/node";

export default defineMain({
  staticDirs: [
    { from: "../node_modules/@unocss/runtime", to: "/unocss-runtime" },
  ],
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [
    {
      name: "addon-storybook-sync",
      options: {
        port:
          Number(process.env.WEBSTORM_ADDON_STORYBOOK_SYNC_PORT) || undefined,
      },
    },
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@whitespace/storybook-addon-html",
    "@storybook/addon-vitest",
  ],
  framework: "@storybook/react-vite",
  features: {
    sidebarOnboardingChecklist: false,
    docgenServer: true,
    experimentalReactComponentMeta: true,
    componentsManifest: true,
  },
});
