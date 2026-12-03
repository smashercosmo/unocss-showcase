import { useState } from "react";
import { expect, waitFor } from "storybook/test";

import preview from "#.storybook/preview";
import { Box } from "#components/Box";
import { Grid } from "#components/Grid";

const children = (
  <>
    <Grid row="1 / -1" column="1" padding="sm" backgroundColor="gray-600">
      Hello
    </Grid>
    <Grid row="1 / -1" column="2" padding="sm" backgroundColor="gray-600">
      Hello
    </Grid>
    <Grid row="1 / -1" column="3" padding="sm" backgroundColor="gray-600">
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
        include: [
          "asChild",
          "component",
          "inline",
          "align",
          "justify",
          "gap",
          "rowGap",
          "columnGap",
          "columns",
          "rows",
          "areas",
        ],
      },
    },
    args: {
      asChild: false,
      component: undefined,
      inline: false,
    },
    render: ({ component = "section", ...rest }) => {
      return (
        <Grid {...rest}>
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

/**
 * Grid values are written in plain CSS syntax, spaces included: `columns`
 * defines the tracks, `areas` names them, and children are placed with `area`.
 */
export const TemplateAreas = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <Grid
      columns="120px minmax(0, 1fr)"
      areas='"sidebar main" "footer footer"'
      gap="sm"
      inlineSize={360}
    >
      {(["sidebar", "main", "footer"] as const).map((area) => (
        <Box
          key={area}
          area={area}
          padding="sm"
          backgroundColor="gray-600"
          color="white"
        >
          {area}
        </Box>
      ))}
    </Grid>
  ),
  play: async ({ canvas }) => {
    const grid = canvas.getByText("sidebar").parentElement!;
    await waitFor(() => {
      expect(getComputedStyle(grid).gridTemplateAreas).toBe(
        '"sidebar main" "footer footer"',
      );
      expect(getComputedStyle(grid).gridTemplateColumns).toMatch(/^120px /);
      // `footer` spans both columns, so it's as wide as the whole grid.
      expect(canvas.getByText("footer").offsetWidth).toBe(grid.offsetWidth);
    });
  },
});

/**
 * `areas` can change after the first render: the button moves the sidebar to
 * the other side, and the grid's class changes on the same element.
 */
export const SwappingAreas = meta.story({
  parameters: { controls: { disable: true } },
  render: () => <SwappableSidebar />,
  play: async ({ canvas, userEvent }) => {
    const grid = canvas.getByText("sidebar").parentElement!;
    await waitFor(() => {
      expect(getComputedStyle(grid).gridTemplateAreas).toBe('"sidebar main"');
    });

    await userEvent.click(canvas.getByRole("button", { name: "Swap sides" }));

    await waitFor(() => {
      expect(getComputedStyle(grid).gridTemplateAreas).toBe('"main sidebar"');
    });
  },
});

function SwappableSidebar() {
  const [swapped, setSwapped] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setSwapped((value) => !value)}>
        Swap sides
      </button>
      <Grid
        columns="1fr 1fr"
        areas={swapped ? '"main sidebar"' : '"sidebar main"'}
        gap="sm"
        inlineSize={360}
      >
        {(["sidebar", "main"] as const).map((area) => (
          <Box
            key={area}
            area={area}
            padding="sm"
            backgroundColor="gray-600"
            color="white"
          >
            {area}
          </Box>
        ))}
      </Grid>
    </>
  );
}
