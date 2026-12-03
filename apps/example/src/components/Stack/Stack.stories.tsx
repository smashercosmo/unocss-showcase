import { expect, spyOn, waitFor } from "storybook/test";

import preview from "#.storybook/preview";
import { Box } from "#components/Box";
import { Stack } from "#components/Stack";

// Labels of different lengths, so `align`, `justify` and `wrap` have a visible effect.
const folders = ["Inbox", "Drafts", "Sent", "Archive", "Spam", "Trash"];

const children = (
  <>
    {folders.map((folder) => (
      <Box key={folder} padding="sm" backgroundColor="gray-600" color="white">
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

const meta = preview
  .type<{ args: { component?: keyof typeof components | undefined } }>()
  .meta({
    title: "Layout/Stack",
    component: Stack,
    parameters: {
      controls: {
        include: [
          "asChild",
          "component",
          "inline",
          "display",
          "row",
          "direction",
          "md:direction",
          "wrap",
          "flexWrap",
          "gap",
          "align",
          "justify",
          "inlineSize",
          "maxInlineSize",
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
        <Stack {...rest}>
          {rest.asChild && component ? components[component] : children}
        </Stack>
      );
    },
  });

/**
 * Stacks children vertically: `display: flex` with `flex-direction: column`.
 * Try the other props in Controls.
 */
export const Default = meta.story({});

/** The `row` flag lays children out horizontally. */
export const Row = meta.story({
  args: { row: true },
});

/** Any `flex-direction` value through `direction`, here reversing the row. */
export const Reversed = meta.story({
  args: { direction: "row-reverse" },
});

/** The `wrap` flag moves children to a new line when the row runs out of space. */
export const Wrap = meta.story({
  args: { row: true, wrap: true, maxInlineSize: 240 },
});

/**
 * `inline` renders `display: inline-flex`, so the stack flows with the text
 * around it.
 */
export const Inline = meta.story({
  args: { inline: true, row: true },
  decorators: [
    (Story) => (
      <div>
        Text before <Story /> text after
      </div>
    ),
  ],
});

/**
 * A flag wins over the style prop it replaces: `inline` beats
 * `display="block"`. In development, a console warning says that `display` is
 * ignored.
 */
export const FlagWins = meta.story({
  args: { inline: true, display: "block", row: true },
  beforeEach() {
    const warn = spyOn(console, "warn");
    return () => warn.mockRestore();
  },
  play: async ({ canvas }) => {
    const stack = canvas.getByText("Inbox").parentElement!;
    await waitFor(() => {
      expect(getComputedStyle(stack).display).toBe("inline-flex");
    });
    await expect(console.warn).toHaveBeenCalledWith(
      'Stack: `inline` and `display="block"` are both set. `inline` wins, so `display` is ignored.',
    );
  },
});

/** `align` centers children on the cross axis instead of stretching them. */
export const Centered = meta.story({
  args: { align: "center", inlineSize: 240 },
});

/** `justify` distributes children along the main axis. */
export const SpaceBetween = meta.story({
  args: { row: true, justify: "space-between", inlineSize: 480 },
});

/**
 * A column on small screens that turns into a row from the `md` breakpoint
 * (48rem) up.
 */
export const ResponsiveDirection = meta.story({
  args: { "md:direction": "row" },
});

/** With `asChild`, the stack styles its only child instead of rendering a `div`. */
export const AsChild = meta.story({
  // Fixed JSX, not args: with `asChild`, `children` must be the one element to
  // style, which the args type can't express. `Default` toggles it in Controls.
  parameters: { controls: { disable: true } },
  render: () => (
    <Stack asChild gap="sm">
      <section>{children}</section>
    </Stack>
  ),
});
