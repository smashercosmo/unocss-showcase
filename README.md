# UnoCSS Showcase

This project shows how flexible [UnoCSS](https://unocss.dev/) is and how far you
can bend it to your needs, even unusual ones.

It contains a small set of packages for building **typed layout primitives**
(`Box`, `Stack`, `Grid`, …) for React. You write props in plain CSS syntax, and
UnoCSS extracts them statically at build time into atomic CSS. No CSS-in-JS
runtime is involved.

```tsx
<Grid columns="200px minmax(900px, 1fr) 100px" gap="lg" md:gap="2xl" />
```

> [!IMPORTANT]
> **The packages are not released yet.** No `@unocss-box-component/*` package
> is published to npm. They live in this monorepo and are consumed through the
> pnpm workspace (`workspace:*`). The install commands below show how they're
> meant to be used once published. Until then the APIs may still change.

## Contents

- [The goal](#the-goal)
- [At a glance](#at-a-glance)
- [Packages](#packages)
- [How it works](#how-it-works)
- [Getting started](#getting-started)
- [`@unocss-box-component/create`](#unocss-box-componentcreate)
- [`@unocss-box-component/preset`](#unocss-box-componentpreset)
- [Configuration: `theme` and `descriptors`](#configuration-theme-and-descriptors)
- [Deriving `Stack` and `Grid` from `Box`](#deriving-stack-and-grid-from-box)
- [Type helpers](#type-helpers)
- [Differences from the attributify preset](#differences-from-the-attributify-preset)
- [Gotchas](#gotchas)
- [Repository layout](#repository-layout)
- [Development](#development)

## The goal

I wanted to create primitive layout components like Box, Stack, Grid, etc.,
whose prop values can be written in a human-readable form. So instead of
writing cryptic Tailwind classes like
`grid-cols-[200px_minmax(900px,_1fr)_100px]`, you could write
`<Grid columns="200px minmax(900px, 1fr) 100px" />` (which is closer to the CSS
syntax) and get the same static CSS extraction we all love.

Along the way the project got:

- **Typed props.** Prop names and allowed values are inferred from your theme
  and descriptors: `padding="lg"` autocompletes and `padding="huge"` is a type
  error.
- **Design tokens as CSS variables.** Token values compile to
  `var(--space__lg)`, so you can retheme (for example for dark mode) by
  redefining variables, without generating new CSS.
- **Responsive props.** `md:padding="xl"` becomes a `min-width` media query
  built from your breakpoints.
- **Readable class names.** `<Box padding="lg" columns="1fr 2fr" />` renders
  `class="padding__lg grid-template-columns__1fr_2fr"`.
- **Logical properties first**, with optional fallbacks for older browsers.
- **Composition.** `Stack`, `Grid` and your own primitives are thin wrappers
  around `Box`.

## At a glance

```tsx
<Box padding="lg" md:padding="2xl" backgroundColor="gray-100" inlineSize={300}>
  Hello
</Box>
```

renders

```html
<div
  class="padding__lg md:padding__2xl background-color__gray-100 inline-size__300"
>
  Hello
</div>
```

and UnoCSS generates this CSS at build time (formatted here for readability):

```css
.background-color__gray-100 {
  background-color: var(--color__gray-100);
}
.padding__lg {
  padding: var(--space__lg);
}
.inline-size__300 {
  inline-size: 300px;
}
@media (min-width: 48em) {
  .md\:padding__2xl {
    padding: var(--space__2xl);
  }
}
```

## Packages

| Package                            | Location             | What it does                                                                                 |
| ---------------------------------- | -------------------- | -------------------------------------------------------------------------------------------- |
| **`@unocss-box-component/create`** | `packages/component` | `createBoxComponent()` builds a typed React `Box` component from your theme and descriptors. |
| **`@unocss-box-component/preset`** | `packages/preset`    | `presetBoxComponent()` is the UnoCSS preset that turns `Box` props into CSS.                 |
| `@unocss-box-component/types`      | `packages/types`     | Type helpers for describing props and deriving components (`Descriptor`, `OmitProps`, …).    |
| `@unocss-box-component/defaults`   | `packages/defaults`  | A ready-made `theme` and `descriptors` to start from.                                        |
| `@unocss-box-component/extractor`  | `packages/extractor` | The custom UnoCSS extractor (the preset already includes it).                                |
| `@unocss-box-component/utils`      | `packages/utils`     | Internal, shared by `create`, `preset` and the extractor: class names and style properties.  |

The two packages you use directly are **`create`** (runtime, React) and
**`preset`** (build time, UnoCSS). Everything else supports them.

## How it works

Two independent halves produce the same class names from the same props:

```
                   <Box padding="lg" columns="1fr 2fr" />
                     │                                │
        build time: UnoCSS + preset            runtime: React + Box
                     │                                │
   1. the extractor finds props written      1. Box looks each prop up
      on <Box>, <Stack>, <Grid>… tags           in the descriptors
      → padding__lg, columns__1fr 2fr        2. and turns it into a class
   2. rules generated from descriptors          name with the same scheme
      turn them into declarations               (shared `utils` package)
   3. postprocess renames the selectors
      to their final kebab-case form
                     │                                │
                     ▼                                ▼
   .padding__lg{padding:var(--space__lg)}     <div class="padding__lg
   .grid-template-columns__1fr_2fr{…}           grid-template-columns__1fr_2fr">
```

As a result:

- **`Box` has no styling runtime.** It only maps props to class names and
  renders a `<div>` (or your own element, see [`asChild`](#aschild)).
- **Extraction is static.** A value must appear in your source code for CSS to
  be generated for it (see [Gotchas](#gotchas) and [Safelist](#safelist)).
- **Both halves must share the same `theme` and `descriptors`.**

## Getting started

### 1. Install

```sh
# ⚠️ Not published yet: this is how installation will look once released.
pnpm add @unocss-box-component/create react react-dom
pnpm add -D unocss @unocss-box-component/preset @unocss-box-component/types
```

Peer dependencies:

- `create`: `react` and `react-dom` ≥ 19
- `preset`: `@unocss/core`, `@unocss/preset-attributify`, `@unocss/preset-mini`
  and `@unocss/runtime` ≥ 66

The packages currently ship TypeScript sources (their `exports` point to
`src/index.ts`). Until they're published, try them in this repository:
[`apps/example`](apps/example) consumes them through the workspace.

### 2. Define a theme

```ts
// src/theme.ts
import type { GenericTheme } from "@unocss-box-component/types";

export const theme = {
  space: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.5rem",
    "2xl": "2rem",
  },
  color: {
    white: "#ffffff",
    "gray-100": "#f3f4f6",
    "gray-900": "#111827",
    "blue-600": "#2563eb",
  },
  breakpoints: { sm: "34em", md: "48em", lg: "64em" },
} satisfies GenericTheme;
```

### 3. Define the CSS variables

Token values are **not** written into the generated CSS. The CSS refers to
variables named `--{token group in kebab-case}__{key}`, and you define them
yourself:

```css
/* src/tokens.css */
:root {
  --space__xs: 0.25rem;
  --space__sm: 0.5rem;
  --space__md: 0.75rem;
  --space__lg: 1rem;
  --space__xl: 1.5rem;
  --space__2xl: 2rem;

  --color__white: #ffffff;
  --color__gray-100: #f3f4f6;
  --color__gray-900: #111827;
  --color__blue-600: #2563eb;
}
```

### 4. Describe the props

[Descriptors](#descriptors) tell both halves which CSS properties become props
and which values they accept:

```ts
// src/descriptors.ts
import type { Descriptor as GenericDescriptor } from "@unocss-box-component/types";

import type { theme } from "./theme";

type Descriptor = GenericDescriptor<typeof theme>;

const colors = {
  properties: ["color", "backgroundColor", "borderColor"],
  token: "color",
  values: ["transparent", "currentColor"],
} as const satisfies Descriptor;

const paddings = {
  properties: ["padding", "paddingInline", "paddingBlock"],
  token: "space",
  values: [0],
} as const satisfies Descriptor;

const gaps = {
  properties: ["gap", "rowGap", "columnGap"],
  token: "space",
  values: [0],
} as const satisfies Descriptor;

const sizes = {
  properties: ["inlineSize", "maxInlineSize", "blockSize"],
  isUnitlessNumberAShortcutForPixelValue: true,
} as const satisfies Descriptor;

const display = {
  properties: ["display"],
  values: ["none", "block", "flex", "inline-flex", "grid", "inline-grid"],
} as const satisfies Descriptor;

const flexDirection = {
  properties: [{ name: "flexDirection", shortcut: "direction" }],
  values: ["row", "column", "row-reverse", "column-reverse"],
} as const satisfies Descriptor;

const alignItems = {
  properties: [{ name: "alignItems", shortcut: "align" }],
  values: ["start", "center", "end", "stretch", "baseline"],
} as const satisfies Descriptor;

const grid = {
  properties: [
    { name: "gridTemplateColumns", shortcut: "columns" },
    { name: "gridTemplateRows", shortcut: "rows" },
    { name: "gridColumn", shortcut: "column" },
    { name: "gridRow", shortcut: "row" },
  ],
} as const satisfies Descriptor;

export const descriptors = {
  colors,
  paddings,
  gaps,
  sizes,
  display,
  flexDirection,
  alignItems,
  grid,
} as const;
```

> [!TIP]
> To skip steps 2 and 4, import the ready-made `theme` and `descriptors` from
> `@unocss-box-component/defaults`. They include an `oklch` color palette,
> spacing, radius, typography and breakpoint tokens, plus descriptors for
> spacing, colors, sizes, insets, flexbox, grid, alignment, borders, overflow,
> position and display. You still need to define the CSS variables yourself
> ([`apps/example/src/tokens.css`](apps/example/src/tokens.css) is a good
> starting point).

### 5. Configure UnoCSS

```ts
// uno.config.ts
import { presetBoxComponent } from "@unocss-box-component/preset";
import { defineConfig } from "unocss";

import { descriptors } from "./src/descriptors";
import { theme } from "./src/theme";

export default defineConfig({
  theme,
  presets: [
    presetBoxComponent({
      descriptors,
      components: ["Box", "Stack", "Grid"],
    }),
  ],
});
```

```ts
// vite.config.ts
import react from "@vitejs/plugin-react";
import UnoCSS from "unocss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [UnoCSS(), react()],
});
```

```tsx
// src/main.tsx
import "virtual:uno.css";
import "./tokens.css";
```

### 6. Create `Box` and use it

```ts
// src/components/Box.tsx
import { createBoxComponent } from "@unocss-box-component/create";

import { descriptors } from "../descriptors";
import { theme } from "../theme";

export const Box = createBoxComponent({ theme, descriptors });
```

```tsx
<Box
  display="flex"
  direction="column"
  gap="md"
  padding="lg"
  md:padding="2xl"
  maxInlineSize={1200}
  backgroundColor="gray-100"
>
  …
</Box>
```

## `@unocss-box-component/create`

> Not released yet. The source lives in [`packages/component`](packages/component).

### `createBoxComponent({ theme, descriptors })`

Returns a React component, `Box`, that renders a `<div>`. Its props are
inferred from `theme` and `descriptors`, so call it once per design system and
export the result.

```ts
export const Box = createBoxComponent({ theme, descriptors });
```

### Props

| Kind                    | Example               | Rendered class                                                     |
| ----------------------- | --------------------- | ------------------------------------------------------------------ |
| Descriptor property     | `paddingInline="lg"`  | `padding-inline__lg`                                               |
| Shortcut                | `columns="1fr 2fr"`   | `grid-template-columns__1fr_2fr` (same as `gridTemplateColumns`)   |
| Responsive              | `md:padding="xl"`     | `md:padding__xl`                                                   |
| Unitless number         | `inlineSize={300}`    | `inline-size__300` → `inline-size: 300px`                          |
| `ref`                   | `ref={ref}`           | Forwarded to the `<div>` (React 19 passes `ref` as a regular prop) |
| `asChild`               | see [below](#aschild) | Classes go onto the child element instead of a `<div>`             |
| `data-*`, `aria-*`, etc | `data-testid="card"`  | Passed to the element untouched                                    |

Props that don't match a descriptor are passed to the rendered element. Note
that `Box`'s **types** only declare descriptor props, `ref`, `children` and
`asChild`. TypeScript always accepts `data-*` and `aria-*` attributes in JSX,
but for event handlers or other DOM attributes, use `asChild` with your own
element.

Responsive props are typed from `theme.breakpoints`: with breakpoints
`sm | md | lg` every property also gets `sm:…`, `md:…` and `lg:…` variants. A
prefix that isn't a known breakpoint is ignored.

### `asChild`

With `asChild`, `Box` renders no element of its own. It merges its class names
into its only child, which must be a single React element:

```tsx
<Box asChild padding="lg" backgroundColor="gray-100">
  <section className="card" aria-labelledby="title">
    …
  </section>
</Box>
```

```html
<section
  class="card padding__lg background-color__gray-100"
  aria-labelledby="title"
>
  …
</section>
```

The child's own class names come first, and its own props take precedence over
anything `Box` passes through.

### Class names

Class names follow one scheme, `{breakpoint:}{css-property}__{value}`:

| Prop                                      | Class name                                             |
| ----------------------------------------- | ------------------------------------------------------ |
| `padding="lg"`                            | `padding__lg`                                          |
| `lg:backgroundColor="blue-600"`           | `lg:background-color__blue-600`                        |
| `columns="repeat(3, 1fr)"`                | `grid-template-columns__repeat(3,1fr)`                 |
| `row="1 / -1"`                            | `grid-row__1/-1`                                       |
| `inlineSize="300px"`, `inlineSize={300}`  | `inline-size__300`                                     |
| `areas='"header header" "footer footer"'` | `grid-template-areas__'header_header'_'footer_footer'` |

Shortcuts resolve to the full property name, spaces around `,` and `/` are
removed, and the remaining whitespace becomes `_`, the same convention UnoCSS
and Tailwind use for arbitrary values. (It's `_` and not `-` because CSS values
contain hyphens, as in `1 / -1`, so a `-` couldn't be turned back into a space.)
Double quotes become single quotes, which CSS reads the same, so that a class
name never contains a `"`: it would end the `class="…"` attribute it sits in.
Only a value that already contains a `'`, such as `'"don't"'`, keeps its `"`.
The names are deterministic, with no hashes, so they're easy to read in
DevTools and stay identical between server and client rendering.

## `@unocss-box-component/preset`

> Not released yet. The source lives in [`packages/preset`](packages/preset).

### `presetBoxComponent(options)`

```ts
presetBoxComponent({
  descriptors, // required
  components: ["Box", "Stack", "Grid"], // recommended
  safelist: [descriptors.colors], // optional
});
```

| Option        | Type                         | Description                                                                                                                                                                                                                                            |
| ------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `descriptors` | `Record<string, Descriptor>` | **Required.** The same object you pass to `createBoxComponent`. The preset throws if it's missing.                                                                                                                                                     |
| `components`  | `string[]`                   | Names of the JSX tags whose attributes are read as props. Without it, the attributes of **every** element are read, so a plain `<div color="…">` would generate CSS too. Class names (see [Runtime mode](#runtime-mode-storybook)) don't depend on it. |
| `safelist`    | `Descriptor[]`               | Descriptors whose values are always generated, whether they appear in the source or not. See [Safelist](#safelist).                                                                                                                                    |

The theme isn't a preset option. Pass it to UnoCSS itself
(`defineConfig({ theme })`), where the preset reads `breakpoints` and token
keys from it.

### What the preset adds to UnoCSS

- **An extractor** that reads props from component tags. Unlike UnoCSS's
  default extractor, it keeps spaces inside values.
- **Rules**: one dynamic rule per descriptor property (and shortcut), such as
  `^(?:gridTemplateColumns|columns)__(.*)$`.
- **Breakpoint variants** (from `@unocss/preset-mini`): `md:` prefixes become
  mobile-first `@media (min-width: …)` queries built from `theme.breakpoints`.
- **A postprocess step** that renames the selectors to the final kebab-case
  class names, the same ones `Box` renders.

### What gets extracted

```tsx
<Box padding="lg" />                                // padding__lg
<Box md:padding='xl' />                             // md:padding__xl
<Box inlineSize={300} />                            // inlineSize__300
<Box color={isActive ? "blue-600" : "gray-900"} />  // color__blue-600, color__gray-900
<Grid areas={`"header header" "main aside"`} />     // template literals work too
<Box color={theme.accent} />                        // ❌ nothing: the value isn't in the source
```

Inside `{…}` expressions, the extractor collects every string literal and
every standalone number. This sometimes produces a few rules nobody uses,
which does no harm.

### Safelist

When a value is computed at runtime (from an API, a lookup table, a prop of a
parent component), the extractor can't see it. The `safelist` option generates
**every** value of the given descriptors up front: its `values` plus every key
of its `token` group in the theme.

```ts
presetBoxComponent({
  descriptors,
  components: ["Box", "Stack", "Grid"],
  safelist: [
    descriptors.colors, // color__*, background-color__*, border-color__* for every color token
    { ...descriptors.sizes, values: [0, 1] }, // narrow it down with your own `values`
  ],
});
```

The safelist only covers the values from `values` and the theme, not
breakpoint-prefixed variants. Use it sparingly: every safelisted descriptor
adds `properties × values` rules to your CSS.

### Runtime mode (Storybook)

The same preset works in the browser with
[`@unocss/runtime`](https://unocss.dev/integrations/runtime). Storybook in this
repo uses runtime mode, so that controls can set any value live (see
[`apps/example/.storybook/preview.ts`](apps/example/.storybook/preview.ts)):

```ts
import initUnocssRuntime from "@unocss/runtime";

await initUnocssRuntime({
  defaults: {
    theme,
    presets: [
      presetBoxComponent({ descriptors, components: ["Box", "Stack", "Grid"] }),
    ],
  },
});
```

In the DOM there is no `<Box>` tag anymore, only
`<div class="padding__lg">`, so the extractor reads the props back from class
names, on every element. It turns `_` back into spaces, so
`grid-template-areas__'side_main'` becomes `grid-template-areas: 'side main'`.

Only a class that is exactly what `Box` renders for a style prop is read:
`card__title` (not a style property) and `padding__300px` (`Box` renders
`padding__300`) are skipped. `components` plays no part in this. It's still
worth passing in runtime mode, where it keeps the attributes of plain DOM
elements, such as `<textarea rows="4">`, from being read as props.

> [!NOTE]
> In runtime mode, a single literal `_` inside a value is read back as a space
> (`gridArea="main_content"` becomes `main content`). Double underscores, as in
> `var(--sidebar__width)`, are kept. Build-time extraction reads values from
> your source code and isn't affected. Use it in production.

## Configuration: `theme` and `descriptors`

Everything is configured with two plain objects. Pass **the same two objects**
to both halves:

| Object        | `createBoxComponent` | UnoCSS config                         |
| ------------- | -------------------- | ------------------------------------- |
| `theme`       | `{ theme }`          | `defineConfig({ theme })`             |
| `descriptors` | `{ descriptors }`    | `presetBoxComponent({ descriptors })` |

### Theme

```ts
type GenericTheme = {
  breakpoints?: Record<string, string>;
} & Record<string, Record<string, string | number>>;
```

- Each top-level key except `breakpoints` is a **token group** (`space`,
  `color`, `borderRadius`, …). Descriptors refer to a group with `token`.
- The **keys** of a group are the values the props accept (`padding="lg"`) and
  form the CSS variable names, together with the group name in kebab-case:
  `space.lg` → `var(--space__lg)`, `borderRadius.md` →
  `var(--border-radius__md)`. Keys are used as they are.
- The packages only use the **values** of a group in one place, the
  breakpoints. Token values live in your CSS variables, so keep the two in
  sync.
- **`breakpoints`** sets both the responsive prop names (`md:padding`) and
  their mobile-first media queries (`@media (min-width: 48em)`).
- **Breakpoint names can't start with a digit.** A responsive prop is written
  as a JSX attribute, and JSX attribute names can't start with a digit:
  `<Box 2xl:padding="lg" />` is a syntax error in TypeScript, Babel and Oxc.
  Use `xxl` rather than `2xl`. Digits, `-` and `_` are fine anywhere after
  the first character (`xl2`, `md-up`). Token keys aren't affected, because
  they're values: `padding="2xl"` works.

Since components refer to variables and not to raw values, you can retheme
without changing any CSS that UnoCSS generates:

```css
:root {
  --color__surface: #ffffff;
  --color__text: #111827;
}

[data-theme="dark"] {
  --color__surface: #111827;
  --color__text: #f9fafb;
}
```

Every `<Box backgroundColor="surface" color="text">` follows the active theme.

> [!NOTE]
> [`experimental/css-variables-to-theme-object-vite-plugin`](experimental/css-variables-to-theme-object-vite-plugin)
> keeps the CSS as the single source of truth. It watches a CSS file with
> `--{group}__{key}` variables and generates the matching `theme` object as a
> TypeScript module, with HMR. Group names are converted to camelCase
> (`--border-radius__md` → `borderRadius.md`), the reverse of what the preset
> does, so the names line up both ways. It's currently disabled in
> `apps/example/vite.config.ts`.

### Descriptors

A descriptor describes a group of CSS properties that share the same set of
values. The descriptors object maps arbitrary names to descriptors. The names
never appear in the CSS. They let you pick descriptors in types (for example
`Pick<typeof descriptors, "display" | "grid">`) and in the safelist.

```ts
type Descriptor<Theme> = {
  properties: (
    | string
    | { name: string; shortcut?: string; fallback?: string }
  )[];
  token?: keyof Theme;
  values?: (string | number)[];
  isUnitlessNumberAShortcutForPixelValue?: boolean;
};
```

| Field                                    | Meaning                                                                                                                                                                                                                         | Example                                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `properties`                             | CSS properties, in camelCase. Each one becomes a prop.                                                                                                                                                                          | `["padding", "paddingInline"]`                                                             |
| `properties[].shortcut`                  | A shorter alias for the prop. Both names work, and both produce the same class.                                                                                                                                                 | `{ name: "gridTemplateColumns", shortcut: "columns" }`                                     |
| `properties[].fallback`                  | An extra property written before the main one, for browsers without logical properties.                                                                                                                                         | `{ name: "overflowBlock", fallback: "overflowY" }` → `overflow-y:auto;overflow-block:auto` |
| `token`                                  | The theme group to take values from. Its keys become `var(--{token in kebab-case}__{key})`.                                                                                                                                     | `"space"`                                                                                  |
| `values`                                 | Literal values written as is. With a `token` they're accepted alongside its keys. Without one, they're the only values accepted.                                                                                                | `[0, "auto"]`                                                                              |
| `isUnitlessNumberAShortcutForPixelValue` | Integers become pixels: `inlineSize={300}` → `300px`. `0` stays `0`. `"300px"` is treated like `300` and shares its class, so you don't get two rules for the same style. Other units (`"40rem"`, `"50%"`) are used as written. | `true`                                                                                     |

**How a value becomes CSS:**

1. If the descriptor has a `token` and the value isn't in `values`, the value
   becomes `var(--{token in kebab-case}__{value})`.
2. Otherwise the value is used as written. With
   `isUnitlessNumberAShortcutForPixelValue`, integers get `px`.

With `isUnitlessNumberAShortcutForPixelValue`, an integer `px` value is first
turned into a plain number: `"300px"` → `300`. Both spellings then produce the
same class name and the same CSS.

**How props are typed:**

- If a descriptor has a `token` and/or `values`, its props accept exactly the
  token keys and listed values (`padding?: "xs" | "sm" | … | 0`).
- Without either, its props accept any `string | number`. That's how the grid
  props accept arbitrary CSS like `"200px minmax(900px, 1fr) 100px"`.

**Write descriptors with `as const satisfies Descriptor`.** Without `as const`,
TypeScript widens `values` to `string[]`, and the props lose their literal
types.

#### Example: adding typography props

```ts
// the theme needs `fontSize` and `fontWeight` groups
const fontSizes = {
  properties: ["fontSize"],
  token: "fontSize",
} as const satisfies Descriptor;

const fontWeights = {
  properties: [{ name: "fontWeight", shortcut: "weight" }],
  token: "fontWeight",
} as const satisfies Descriptor;

export const descriptors = { /* … */ fontSizes, fontWeights } as const;
```

`<Box fontSize="lg" weight="bold">` now generates
`font-size: var(--font-size__lg)` and `font-weight: var(--font-weight__bold)`.

Shortcuts must be unique across all descriptors, because each shortcut maps to
exactly one property.

## Deriving `Stack` and `Grid` from `Box`

`Box` is the only component the factory creates. **`Stack`, `Grid` and any
other primitive are ordinary components that wrap `Box`**: they set some
props, rename or hide others, and pass the rest through. The type helpers from
`@unocss-box-component/types` keep their props accurate.

### `Stack`

A flex container that stacks its children vertically by default:

```tsx
// src/components/Stack.tsx
import type {
  DistributedSimplify,
  OmitProps,
} from "@unocss-box-component/types";
import type { ComponentProps } from "react";

import type { descriptors } from "../descriptors";
import type { theme } from "../theme";

import { Box } from "./Box";

type Props = OmitProps<
  typeof theme,
  ComponentProps<typeof Box>,
  // hide `display` and all grid props…
  Pick<typeof descriptors, "display" | "grid">,
  // …including the grid shortcuts (`columns`, `row`, …)
  { shortcuts: "grid" }
> & { inline?: boolean };

export function Stack({
  inline,
  direction,
  ...rest
}: DistributedSimplify<Props>) {
  return (
    <Box
      display={inline ? "inline-flex" : "flex"}
      direction={direction ?? "column"}
      {...rest}
    />
  );
}
```

```tsx
<Stack gap="md" align="center">…</Stack>
<Stack direction="row" md:direction="column" gap="sm">…</Stack>
<Stack asChild gap="sm">
  <ul>…</ul>
</Stack>
// → <ul class="display__flex flex-direction__column gap__sm">…</ul>
```

### `Grid`

A grid container that exposes only the short grid prop names:

```tsx
// src/components/Grid.tsx
type Props = OmitProps<
  typeof theme,
  ComponentProps<typeof Box>,
  // hide `display`, flex props and the long grid names…
  Pick<typeof descriptors, "display" | "flexDirection" | "grid">,
  // …and the `direction` shortcut. Grid shortcuts stay: `columns`, `rows`, …
  { shortcuts: "flexDirection" }
> & { inline?: boolean };

export function Grid({ inline, ...rest }: DistributedSimplify<Props>) {
  return <Box display={inline ? "inline-grid" : "grid"} {...rest} />;
}
```

```tsx
<Grid columns="200px minmax(0, 1fr)" gap="lg">
  <Box column="1 / -1">Header</Box>
  <Box>Sidebar</Box>
  <Box>Content</Box>
</Grid>
```

### Things to keep in mind

- **Add every wrapper to `components`** in the preset options
  (`["Box", "Stack", "Grid"]`). Otherwise props written on `<Stack>` are never
  extracted.
- **Write default values inside the `<Box …>` attributes**, as in
  `direction={direction ?? "column"}` above. The extractor reads the `<Box>`
  inside `Stack.tsx` like any other, so `"flex"`, `"inline-flex"` and
  `"column"` get extracted from there. A default in the parameter list
  (`{ direction = "column" }`) is invisible to it.
- The full versions in
  [`apps/example/src/components`](apps/example/src/components) also accept
  `display`, `direction` and `flexWrap` next to the `inline`, `row` and `wrap`
  flags. A flag wins over the prop it replaces, so
  `<Stack row direction="column">` renders a row, and in development a
  `console.warn` says that `direction` is ignored. Breakpoint versions still
  apply from their breakpoint on: `<Stack inline md:display="block">` is
  inline-flex on small screens and a block from `md` up.

## Type helpers

`@unocss-box-component/types` exports the types the packages are built on:

| Type                                             | Purpose                                                                                                                                            |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GenericTheme`                                   | Constraint for theme objects.                                                                                                                      |
| `Descriptor<Theme>`                              | The type of a single descriptor.                                                                                                                   |
| `PropsFromDescriptor<Theme, D, { shortcuts }>`   | Props produced by one descriptor: the full names, or only the shortcuts with `{ shortcuts: true }`.                                                |
| `PropsFromDescriptors<Theme, Ds, { shortcuts }>` | The same for a whole descriptors object.                                                                                                           |
| `ResponsiveProps<Theme, Props>`                  | Adds a `breakpoint:prop` variant of every prop for every breakpoint.                                                                               |
| `OmitProps<Theme, Props, Ds, { shortcuts }>`     | Removes the props of the given descriptors, with their responsive variants. `shortcuts` names the descriptors whose shortcuts are removed as well. |
| `DistributedSimplify<T>`                         | Flattens intersections into plain objects for readable hovers, while keeping unions (like the `asChild` one) intact.                               |

## Differences from the [attributify preset](https://unocss.dev/presets/attributify)

The extractor was inspired by UnoCSS's attributify mode, but works differently:

- You can use **spaces in attribute values**.
- You can **limit extraction to certain components**.
- It generates **classes**, not attribute selectors, and the attributes never
  reach the DOM.
- Values inside **JSX expressions** (`{cond ? "a" : "b"}`) are extracted.
- Props are **typed** from your theme and descriptors.

## Gotchas

- **Dynamic values aren't extracted.** `padding={size}` generates nothing
  unless the possible values appear as literals somewhere else in the code, or
  you [safelist](#safelist) the descriptor. Prefer
  `padding={compact ? "sm" : "lg"}` over building values at runtime.
- **Unknown tags are skipped.** If a wrapper component isn't listed in
  `components`, its props produce no CSS.
- **Hand-written classes can match.** Class names are read on every element
  (in the DOM, and in HTML, Vue or Svelte files; JSX's `className` isn't read),
  so a class that is exactly a style prop's class, like `display__none`, gets
  that CSS wherever it's used. Other `__` classes, like `card__title`, are
  ignored.
- **No `2xl` breakpoint.** `2xl:padding` can't be written in JSX, and spreading
  it (`{...{ "2xl:padding": "lg" }}`) type-checks but hides it from the
  extractor, so no CSS is generated. Name the breakpoint `xxl` (see
  [Theme](#theme)).
- **Defaults belong in the JSX.** See
  [Things to keep in mind](#things-to-keep-in-mind).
- **Keep both halves on the same config.** If `theme` and `descriptors` live
  in their own modules, list those files in UnoCSS's `configDeps`, so the dev
  server regenerates CSS when they change (see
  [`apps/example/uno.config.ts`](apps/example/uno.config.ts)).
- **TypeScript is the only check.** The preset doesn't validate token keys:
  `padding="huge"` (written in plain JS, or behind a cast) generates
  `var(--space__huge)`, which resolves to nothing.
- **Define the variables.** A token that's in the theme but missing from your
  CSS compiles fine and resolves to nothing at runtime.

## Repository layout

```
apps/example/            Vite + React demo app and Storybook (Box, Stack, Grid)
packages/component/      @unocss-box-component/create
packages/preset/         @unocss-box-component/preset
packages/extractor/      @unocss-box-component/extractor
packages/types/          @unocss-box-component/types
packages/defaults/       @unocss-box-component/defaults
packages/utils/          @unocss-box-component/utils
experimental/            css-variables-to-theme-object-vite-plugin
internal/vitest/         shared Vitest config and coverage report merging
patches/                 pnpm patches for third-party packages
```

## Development

Requirements: Node.js 26 (pnpm downloads it automatically, see `devEngines` in
`package.json`) and pnpm 12.

```sh
pnpm install

pnpm test                               # run all tests (Turborepo)
pnpm typecheck                          # type-check all packages
pnpm report:view                        # run tests and open the merged coverage report
pnpm format                             # format with oxfmt

pnpm --filter @apps/example dev         # demo app
pnpm --filter @apps/example storybook   # Storybook on http://localhost:6006
```

The code is almost fully covered by tests: the CSS output of the preset, the
extractor, the class names rendered by `Box`, and type-level tests for the type
helpers.

## For everyone

Feel free to play around with the project, run tests and Storybook, and please
don't hesitate to ask questions and contribute.
