import preview from "#.storybook/preview";
import { Box } from "#components/Box";

const meta = preview.meta({
  title: "Layout/Box",
  component: Box,
  argTypes: {
    children: {
      table: { disable: true },
    },
    ref: {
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
