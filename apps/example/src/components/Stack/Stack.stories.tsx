import preview from "#.storybook/preview";
import { Box } from "#components/Box";
import { Stack } from "#components/Stack";

// Labels of different lengths, so `align`, `justify` and `wrap` have a visible effect.
const folders = ["Inbox", "Drafts", "Sent", "Archive", "Spam", "Trash"];

const children = (
  <>
    {folders.map((folder) => (
      <Box
        key={folder}
        data-component="Box"
        padding="sm"
        backgroundColor="gray-600"
        color="white"
      >
        {folder}
      </Box>
    ))}
  </>
);

const components = {
  section: <section>{children}</section>,
  main: <main>{children}</main>,
  span: <span>{children}</span>,
};

// `inline`, `row` and `wrap` are left out of `args` on purpose: each one is mutually exclusive with
// `display`, `direction` and `flexWrap`, so presetting them would show combinations Stack rejects.
const meta = preview
  .type<{ args: { component?: keyof typeof components | undefined } }>()
  .meta({
    title: "Layout/Stack",
    component: Stack,
    parameters: {
      // Only `Default` renders from args. The other stories render fixed JSX, see the note above them.
      controls: { disable: true },
    },
    args: {
      asChild: false,
      inline: false,
      row: false,
      wrap: false,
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

/**
 * Stacks children vertically: `display: flex` with `flex-direction: column`.
 * Try the other props in Controls.
 */
export const Default = meta.story({
  parameters: {
    controls: {
      disable: false,
      include: [
        "asChild",
        "component",
        "inline",
        "row",
        "direction",
        "wrap",
        "gap",
        "align",
        "justify",
      ],
    },
  },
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

// The stories below render JSX instead of setting story-level `args`. Storybook types story `args` by
// re-mapping each member of Stack's props union, which has 16 members (asChild × inline|display ×
// row|direction × wrap|flexWrap) with every responsive key, and that makes `tsc` run for minutes.

/** The `row` shortcut lays children out horizontally. */
export const Row = meta.story({
  render: () => (
    <Stack row gap="sm" data-component="Stack">
      {children}
    </Stack>
  ),
});

/** Any `flex-direction` value through `direction`, here reversing the row. */
export const Reversed = meta.story({
  render: () => (
    <Stack direction="row-reverse" gap="sm" data-component="Stack">
      {children}
    </Stack>
  ),
});

/**
 * The `wrap` shortcut moves children to a new line when the row runs out of
 * space.
 */
export const Wrap = meta.story({
  render: () => (
    <Stack row wrap gap="sm" maxInlineSize={240} data-component="Stack">
      {children}
    </Stack>
  ),
});

/**
 * `inline` renders `display: inline-flex`, so the stack flows with the text
 * around it.
 */
export const Inline = meta.story({
  render: () => (
    <div>
      Text before{" "}
      <Stack inline row gap="sm" data-component="Stack">
        {children}
      </Stack>{" "}
      text after
    </div>
  ),
});

/** `align` centers children on the cross axis instead of stretching them. */
export const Centered = meta.story({
  render: () => (
    <Stack align="center" gap="sm" inlineSize={240} data-component="Stack">
      {children}
    </Stack>
  ),
});

/** `justify` distributes children along the main axis. */
export const SpaceBetween = meta.story({
  render: () => (
    <Stack
      row
      justify="space-between"
      gap="sm"
      inlineSize={480}
      data-component="Stack"
    >
      {children}
    </Stack>
  ),
});

/**
 * A column on small screens that turns into a row from the `md` breakpoint
 * (48rem) up.
 */
export const ResponsiveDirection = meta.story({
  render: () => (
    <Stack md:direction="row" gap="sm" data-component="Stack">
      {children}
    </Stack>
  ),
});

/** With `asChild`, the stack styles its only child instead of rendering a `div`. */
export const AsChild = meta.story({
  render: () => (
    <Stack asChild gap="sm" data-component="Stack">
      <section>{children}</section>
    </Stack>
  ),
});
