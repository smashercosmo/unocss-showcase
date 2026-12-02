import preview from "#.storybook/preview";
import { Grid } from "#components/Grid";

const children = (
  <>
    <Grid
      data-component="Grid"
      row="1 / -1"
      column="1"
      padding="sm"
      backgroundColor="gray-600"
    >
      Hello
    </Grid>
    <Grid
      data-component="Grid"
      row="1 / -1"
      column="2"
      padding="sm"
      backgroundColor="gray-600"
    >
      Hello
    </Grid>
    <Grid
      data-component="Grid"
      row="1 / -1"
      column="3"
      padding="sm"
      backgroundColor="gray-600"
    >
      Hello
    </Grid>
  </>
);

const components = {
  section: <section>{children}</section>,
  main: <main>{children}</main>,
  span: <span>{children}</span>,
};

const meta = preview
  .type<{ args: { component?: keyof typeof components | undefined } }>()
  .meta({
    title: "Layout/Grid",
    component: Grid,
    parameters: {
      controls: {
        include: ["asChild", "component", "inline", "align", "justify", "gap", "rowGap", "columnGap", "columns", "rows", "areas"],
      },
    },
    args: {
      asChild: false,
      component: undefined,
      inline: false,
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
