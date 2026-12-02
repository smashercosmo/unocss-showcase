import type { Descriptor as GenericDescriptor } from "@unocss-box-component/types";

import { theme } from "#src/tokens";

type Theme = typeof theme;

type Descriptor = GenericDescriptor<Theme>;

export const colors = {
  properties: ["color", "backgroundColor", "borderColor"],
  token: "color",
  values: ["transparent", "currentColor"],
} as const satisfies Descriptor;

export const margins = {
  properties: [
    "margin",
    "marginInline",
    "marginInlineStart",
    "marginInlineEnd",
    "marginBlock",
    "marginBlockStart",
    "marginBlockEnd",
  ],
  token: "space",
  values: [0, 1, "auto"],
  isUnitlessNumberAShortcutForPixelValue: true,
} as const satisfies Descriptor;

export const paddings = {
  properties: [
    "padding",
    "paddingInline",
    "paddingInlineStart",
    "paddingInlineEnd",
    "paddingBlock",
    "paddingBlockStart",
    "paddingBlockEnd",
  ],
  token: "space",
  values: [0, 1],
  isUnitlessNumberAShortcutForPixelValue: true,
} as const satisfies Descriptor;

export const gaps = {
  properties: ["gap", "rowGap", "columnGap"],
  token: "space",
  values: [0, 1, 2],
  isUnitlessNumberAShortcutForPixelValue: true,
} as const satisfies Descriptor;

export const borderRadiuses = {
  properties: [
    "borderRadius",
    "borderStartEndRadius",
    "borderStartStartRadius",
    "borderEndEndRadius",
    "borderEndStartRadius",
  ],
  token: "borderRadius",
} as const satisfies Descriptor;

export const flexDirection = {
  properties: [{ name: "flexDirection", shortcut: "direction" }],
  values: ["row", "column", "row-reverse", "column-reverse"],
} as const satisfies Descriptor;

export const display = {
  properties: ["display"],
  values: [
    "none",
    "inline",
    "block",
    "flex",
    "grid",
    "inline-block",
    "inline-flex",
    "inline-grid",
    "contents",
  ],
} as const satisfies Descriptor;

export const overflows = {
  properties: [
    "overflow",
    { name: "overflowBlock", fallback: "overflowY" },
    { name: "overflowInline", fallback: "overflowX" },
  ],
  values: ["auto", "hidden", "visible", "clip"],
} as const satisfies Descriptor;

export const grid = {
  properties: [
    { name: "gridTemplateColumns", shortcut: "columns" },
    { name: "gridTemplateAreas", shortcut: "areas" },
    { name: "gridTemplateRows", shortcut: "rows" },
    { name: "gridAutoRows", shortcut: "autoRows" },
    { name: "gridColumn", shortcut: "column" },
    { name: "gridArea", shortcut: "area" },
    { name: "gridRow", shortcut: "row" },
  ],
} as const satisfies Descriptor;

export const position = {
  properties: ["position"],
  values: ["relative", "absolute", "fixed", "sticky"],
} as const satisfies Descriptor;

export const flex = {
  properties: ["flex"],
} as const satisfies Descriptor;

export const flexWrap = {
  properties: ["flexWrap"],
  values: ["nowrap", "wrap", "wrap-reverse"],
} as const satisfies Descriptor;

export const sizes = {
  properties: [
    "inlineSize",
    "minInlineSize",
    "maxInlineSize",
    "blockSize",
    "minBlockSize",
    "maxBlockSize",
  ],
  isUnitlessNumberAShortcutForPixelValue: true,
} as const satisfies Descriptor;

export const insets = {
  properties: [
    "inset",
    "insetInline",
    "insetInlineStart",
    "insetInlineEnd",
    "insetBlock",
    "insetBlockStart",
    "insetBlockEnd",
  ],
  isUnitlessNumberAShortcutForPixelValue: true,
} as const satisfies Descriptor;

export const alignSelfJustifySelf = {
  properties: ["alignSelf", "justifySelf"],
  values: ["center", "end", "start", "baseline", "stretch"],
} as const satisfies Descriptor;

export const alignItems = {
  properties: [{ name: "alignItems", shortcut: "align" }],
  values: ["center", "end", "start", "baseline", "stretch"],
} as const satisfies Descriptor;

export const alignContent = {
  properties: ["alignContent"],
  values: [
    "space-around",
    "space-between",
    "space-evenly",
    "stretch",
    "center",
    "end",
    "start",
    "baseline",
  ],
} as const satisfies Descriptor;

export const justifyContent = {
  properties: [{ name: "justifyContent", shortcut: "justify" }],
  values: [
    "space-around",
    "space-between",
    "space-evenly",
    "stretch",
    "center",
    "end",
    "start",
  ],
} as const satisfies Descriptor;

export const textAlign = {
  properties: ["textAlign"],
  values: ["start", "center", "end"],
} as const satisfies Descriptor;

export const verticalAlign = {
  properties: ["verticalAlign"],
  values: ["baseline", "middle"],
} as const satisfies Descriptor;

export const borderStyle = {
  properties: ["borderStyle"],
  values: ["solid", "dashed"],
} as const satisfies Descriptor;

export const borderWidths = {
  properties: [
    "borderWidth",
    "borderInlineWidth",
    "borderInlineStartWidth",
    "borderInlineEndWidth",
    "borderBlockWidth",
    "borderBlockStartWidth",
    "borderBlockEndWidth",
  ],
  isUnitlessNumberAShortcutForPixelValue: true,
} as const satisfies Descriptor;

export const descriptors = {
  colors,
  margins,
  paddings,
  gaps,
  borderRadiuses,
  flexDirection,
  display,
  overflows,
  grid,
  flex,
  flexWrap,
  position,
  sizes,
  insets,
  alignItems,
  alignSelfJustifySelf,
  justifyContent,
  alignContent,
  textAlign,
  verticalAlign,
  borderStyle,
  borderWidths,
} as const;
