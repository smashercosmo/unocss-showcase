import preview from "#.storybook/preview";
import { Box } from "#components/Box";
import { Stack } from "#components/Stack";

const children = (
  <>
    <Box data-component="Box" padding="sm" inlineSize={300} backgroundColor="gray-600">
      Hello
    </Box>
    <Box data-component="Box" padding="sm" inlineSize={300} backgroundColor="gray-600">
      Hello
    </Box>
    <Box data-component="Box" padding="sm" inlineSize={300} backgroundColor="gray-600">
      Hello
    </Box>
    <Box data-component="Box" padding="sm" inlineSize={300} backgroundColor="gray-600">
      Hello
    </Box>
    <Box data-component="Box" padding="sm" inlineSize={300} backgroundColor="gray-600">
      Hello
    </Box>
    <Box data-component="Box" padding="sm" inlineSize={300} backgroundColor="gray-600">
      Hello
    </Box>
  </>
);

const components = {
  section: <section>{children}</section>,
  main: <main>{children}</main>,
  span: <span>{children}</span>,
};

const meta = preview.type<{ args: { component?: keyof typeof components } }>().meta({
  title: "Layout/Stack",
  component: Stack,
  parameters: {
    controls: { exclude: ["children", "ref"] },
  },
  args: {
    asChild: false,
    component: undefined,
    gap: "sm",
  },
  render: ({ component = "section", ...rest }) => {
    return (
      <Stack {...rest} data-component="Stack">
        {rest.asChild && component ? components[component] : children}
      </Stack>
    );
  },
});

export const Default = meta.story({
  argTypes: {
    component: {
      description: "Not a real prop. Just to demo asChild behaviour.",
      control: { type: "select" },
      options: ["section", "main", "span"],
      if: { arg: "asChild" },
    },
  },
});
