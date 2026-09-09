import { generateStorybookArgsFromDescriptors } from "@unocss-box-component/utils";

import preview from "#.storybook/preview";
import { Grid } from "#components/Grid";
import { descriptors } from "#src/descriptors";

const children = (
  <>
    <Grid data-component="Grid" row="1 / -1" column="1" padding="sm" backgroundColor="gray-600">
      Hello
    </Grid>
    <Grid data-component="Grid" row="1 / -1" column="2" padding="sm" backgroundColor="gray-600">
      Hello
    </Grid>
    <Grid data-component="Grid" row="1 / -1" column="3" padding="sm" backgroundColor="gray-600">
      Hello
    </Grid>
  </>
);

const components = {
  section: <section>{children}</section>,
  main: <main>{children}</main>,
  span: <span>{children}</span>,
};

const args = generateStorybookArgsFromDescriptors({
  descriptors,
  parameters: {
    grid: { defaultValue: "" },
    alignItems: { defaultValue: undefined },
    justifyContent: { defaultValue: undefined },
    gaps: { defaultValue: "sm", include: ["gap"] },
  },
  shortcuts: ["grid", "alignItems", "justifyContent"],
});

const meta = preview.type<{ args: { component?: keyof typeof components } }>().meta({
  title: "Layout/Grid",
  component: Grid,
  parameters: {
    controls: {
      include: ["asChild", "component", "inline", ...Object.keys(args)],
    },
  },
  args: {
    asChild: false,
    component: undefined,
    inline: false,
    ...args,
  },
  render: ({ component = "section", ...rest }) => {
    return (
      <Grid {...rest} data-component="Grid">
        {rest.asChild && component ? components[component] : children}
      </Grid>
    );
  },
});

export const Default = meta.story({
  argTypes: {
    component: {
      description: "Not a real prop. Just to demo asChild behaviour.",
      control: { type: "select" },
      options: ["section", "main", "span"],
      if: { arg: "asChild", eq: true },
      table: { defaultValue: { summary: "section" } },
    },
  },
});
