import { expect, waitFor } from "storybook/test";

import preview from "#.storybook/preview";
import { Box } from "#components/Box";

const meta = preview.meta({
  title: "Layout/Box",
  component: Box,
  parameters: {
    controls: { exclude: ["ref"] },
  },
  argTypes: {
    children: {
      table: { disable: true },
    },
    asChild: {
      table: { disable: true },
    },
  },
});

export const Default = meta.story({
  args: {
    children: "Hello world",
  },
  render(props) {
    return <Box data-component="Box" {...props} />;
  },
});

// The stories below render fixed JSX, so their controls would do nothing.
// Their `play` functions wait for `@unocss/runtime` to generate the CSS and then
// check the computed style, which covers the whole path from Box's class names
// back to CSS.

/**
 * Size props accept any CSS length as written (`"100px"`, `"15rem"`), and a
 * plain number is a shortcut for pixels.
 */
export const Sizes = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <Box
      data-component="Box"
      blockSize="100px"
      inlineSize={240}
      padding="md"
      backgroundColor="gray-600"
      color="white"
    >
      100px × 240px
    </Box>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByText("100px × 240px");
    await waitFor(() => {
      expect(getComputedStyle(box).blockSize).toBe("100px");
      expect(getComputedStyle(box).inlineSize).toBe("240px");
    });
  },
});

/**
 * `borderRadius` takes the keys of the theme's `borderRadius` group, which
 * resolve to `--border-radius__*` CSS variables.
 */
export const Rounded = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <Box
      data-component="Box"
      borderRadius="lg"
      padding="lg"
      backgroundColor="blue-700"
      color="white"
    >
      Rounded corners
    </Box>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByText("Rounded corners");
    // `--border-radius__lg` is 0.5rem in `src/tokens.css`.
    await waitFor(() => {
      expect(getComputedStyle(box).borderTopLeftRadius).toBe("8px");
    });
  },
});
