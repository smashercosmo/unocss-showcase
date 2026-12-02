/* eslint-disable @typescript-eslint/no-unused-vars -- variables in this file are used only as types */

import { describe, expectTypeOf, it } from "vitest";

import type {
  Descriptor as GenericDescriptor,
  OmitProps as GenericOmitProps,
  PropsFromDescriptor as GenericPropsFromDescriptor,
  PropsFromDescriptors as GenericPropsFromDescriptors,
  Simplify,
} from "./index.ts";

const theme = {
  space: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.5rem",
    "2xl": "2rem",
    "3xl": "2.5rem",
    "4xl": "3rem",
    "5xl": "4rem",
  },
};

type Theme = typeof theme;
type Space = keyof Theme["space"];
type Descriptor = GenericDescriptor<Theme>;

type PropsFromDescriptor<
  TDescriptor extends Descriptor,
  TOptions extends { shortcuts: boolean } = { shortcuts: false },
> = GenericPropsFromDescriptor<Theme, TDescriptor, TOptions>;

type PropsFromDescriptors<
  TDescriptors extends Record<string, Descriptor>,
  TOptions extends { shortcuts?: boolean | keyof TDescriptors } = {
    shortcuts: false;
  },
> = GenericPropsFromDescriptors<Theme, TDescriptors, TOptions>;

type OmitProps<
  TProps,
  TDescriptors extends Record<string, Descriptor>,
  TOptions extends { shortcuts?: keyof TDescriptors } = {},
> = GenericOmitProps<Theme, TProps, TDescriptors, TOptions>;

describe("PropsFromDescriptor", () => {
  it("should use `string | number` as a fallback value for a property if the descriptor is missing both the token and values fields", () => {
    const descriptor = {
      properties: ["flex"],
    } as const satisfies Descriptor;

    expectTypeOf<{ flex?: string | number | undefined }>().toEqualTypeOf<
      PropsFromDescriptor<typeof descriptor>
    >();
  });

  it("should generate property value based on the `token` field", () => {
    const descriptor = {
      properties: ["padding"],
      token: "space",
    } as const satisfies Descriptor;

    expectTypeOf<{ padding?: Space | undefined }>().toEqualTypeOf<
      PropsFromDescriptor<typeof descriptor>
    >();
  });

  it("should generate property value based on the `values` field", () => {
    const descriptor = {
      properties: ["margin"],
      values: [0, 1, "auto"],
    } as const satisfies Descriptor;

    expectTypeOf<{ margin?: 0 | 1 | "auto" | undefined }>().toEqualTypeOf<
      PropsFromDescriptor<typeof descriptor>
    >();
  });

  it("should generate property value based on both the `token` and `values` fields", () => {
    const descriptor = {
      properties: ["margin"],
      token: "space",
      values: [0, 1, "auto"],
    } as const satisfies Descriptor;

    expectTypeOf<{
      margin?: Space | 0 | 1 | "auto" | undefined;
    }>().toEqualTypeOf<PropsFromDescriptor<typeof descriptor>>();
  });

  it("should generate type for multiple properties", () => {
    const descriptorStrings = {
      properties: ["margin", "marginInline", "marginBlock"],
      token: "space",
      values: [0, 1, "auto"],
    } as const satisfies Descriptor;

    const descriptorObjects = {
      properties: [
        { name: "margin" },
        { name: "marginInline" },
        { name: "marginBlock" },
      ],
      token: "space",
      values: [0, 1, "auto"],
    } as const satisfies Descriptor;

    const descriptorMixed = {
      properties: [{ name: "margin" }, "marginInline", { name: "marginBlock" }],
      token: "space",
      values: [0, 1, "auto"],
    } as const satisfies Descriptor;

    type ExpectedType = {
      margin?: Space | 0 | 1 | "auto" | undefined;
      marginInline?: Space | 0 | 1 | "auto" | undefined;
      marginBlock?: Space | 0 | 1 | "auto" | undefined;
    };

    expectTypeOf<ExpectedType>().toEqualTypeOf<
      PropsFromDescriptor<typeof descriptorStrings>
    >();
    expectTypeOf<ExpectedType>().toEqualTypeOf<
      PropsFromDescriptor<typeof descriptorObjects>
    >();
    expectTypeOf<ExpectedType>().toEqualTypeOf<
      PropsFromDescriptor<typeof descriptorMixed>
    >();
  });

  it("should generate type for shortcuts", () => {
    const descriptor = {
      properties: [
        { name: "gridTemplateColumns", shortcut: "columns" },
        { name: "gridTemplateRows", shortcut: "rows" },
        { name: "gridAutoRows", shortcut: "autoRows" },
        { name: "gridColumn", shortcut: "column" },
        { name: "gridRow", shortcut: "row" },
      ],
    } as const satisfies Descriptor;

    expectTypeOf<{
      gridTemplateColumns?: string | number | undefined;
      gridTemplateRows?: string | number | undefined;
      gridAutoRows?: string | number | undefined;
      gridColumn?: string | number | undefined;
      gridRow?: string | number | undefined;
    }>().toEqualTypeOf<PropsFromDescriptor<typeof descriptor>>();

    expectTypeOf<{
      columns?: string | number | undefined;
      rows?: string | number | undefined;
      autoRows?: string | number | undefined;
      column?: string | number | undefined;
      row?: string | number | undefined;
    }>().toEqualTypeOf<
      PropsFromDescriptor<typeof descriptor, { shortcuts: true }>
    >();
  });
});

describe("PropsFromDescriptors", () => {
  const descriptors = {
    position: {
      properties: ["position"],
      values: ["relative", "absolute", "fixed", "sticky"],
    },
    alignItems: {
      properties: [{ name: "alignItems", shortcut: "align" }],
      values: ["center", "end", "start", "baseline", "stretch"],
    },
    grid: {
      properties: [
        { name: "gridTemplateColumns", shortcut: "columns" },
        { name: "gridTemplateRows", shortcut: "rows" },
        { name: "gridAutoRows", shortcut: "autoRows" },
        { name: "gridColumn", shortcut: "column" },
        { name: "gridRow", shortcut: "row" },
      ],
    },
  } as const satisfies Record<string, Descriptor>;

  it("should generate types for all descriptors (without shortcuts)", () => {
    expectTypeOf<{
      gridTemplateColumns?: string | number | undefined;
      gridTemplateRows?: string | number | undefined;
      gridAutoRows?: string | number | undefined;
      gridColumn?: string | number | undefined;
      gridRow?: string | number | undefined;
      alignItems?:
        | "center"
        | "end"
        | "start"
        | "baseline"
        | "stretch"
        | undefined;
      position?: "relative" | "absolute" | "fixed" | "sticky" | undefined;
    }>().toEqualTypeOf<Simplify<PropsFromDescriptors<typeof descriptors>>>();
  });

  it("should generate types for all descriptors (with shortcuts)", () => {
    expectTypeOf<{
      gridTemplateColumns?: string | number | undefined;
      columns?: string | number | undefined;
      gridTemplateRows?: string | number | undefined;
      rows?: string | number | undefined;
      gridAutoRows?: string | number | undefined;
      autoRows?: string | number | undefined;
      gridColumn?: string | number | undefined;
      column?: string | number | undefined;
      gridRow?: string | number | undefined;
      row?: string | number | undefined;
      align?: "center" | "end" | "start" | "baseline" | "stretch" | undefined;
      alignItems?:
        | "center"
        | "end"
        | "start"
        | "baseline"
        | "stretch"
        | undefined;
      position?: "relative" | "absolute" | "fixed" | "sticky" | undefined;
    }>().toEqualTypeOf<
      Simplify<PropsFromDescriptors<typeof descriptors, { shortcuts: true }>>
    >();
  });

  it("should generate types for all descriptors (with specified shortcuts)", () => {
    expectTypeOf<{
      gridTemplateColumns?: string | number | undefined;
      gridTemplateRows?: string | number | undefined;
      gridAutoRows?: string | number | undefined;
      gridColumn?: string | number | undefined;
      gridRow?: string | number | undefined;
      align?: "center" | "end" | "start" | "baseline" | "stretch" | undefined;
      alignItems?:
        | "center"
        | "end"
        | "start"
        | "baseline"
        | "stretch"
        | undefined;
      position?: "relative" | "absolute" | "fixed" | "sticky" | undefined;
    }>().toEqualTypeOf<
      Simplify<
        PropsFromDescriptors<typeof descriptors, { shortcuts: "alignItems" }>
      >
    >();
  });
});

describe("OmitProps", () => {
  const descriptors = {
    position: {
      properties: ["position"],
      values: ["relative", "absolute", "fixed", "sticky"],
    },
    alignItems: {
      properties: [{ name: "alignItems", shortcut: "align" }],
      values: ["center", "end", "start", "baseline", "stretch"],
    },
    grid: {
      properties: [
        { name: "gridTemplateColumns", shortcut: "columns" },
        { name: "gridTemplateRows", shortcut: "rows" },
        { name: "gridAutoRows", shortcut: "autoRows" },
        { name: "gridColumn", shortcut: "column" },
        { name: "gridRow", shortcut: "row" },
      ],
    },
  } as const satisfies Record<string, Descriptor>;

  type Props = PropsFromDescriptors<typeof descriptors, { shortcuts: true }>;

  it("should generate type without specified props (but keeping shortcuts intact)", () => {
    expectTypeOf<{
      align?: "baseline" | "center" | "end" | "start" | "stretch" | undefined;
      alignItems?:
        | "baseline"
        | "center"
        | "end"
        | "start"
        | "stretch"
        | undefined;
      autoRows?: string | number | undefined;
      column?: string | number | undefined;
      columns?: string | number | undefined;
      position?: "absolute" | "fixed" | "relative" | "sticky" | undefined;
      row?: string | number | undefined;
      rows?: string | number | undefined;
    }>().toEqualTypeOf<
      Simplify<OmitProps<Props, Pick<typeof descriptors, "grid">>>
    >();
  });

  it("should generate type without specified props and shortcuts", () => {
    expectTypeOf<{
      align?: "baseline" | "center" | "end" | "start" | "stretch" | undefined;
      alignItems?:
        | "baseline"
        | "center"
        | "end"
        | "start"
        | "stretch"
        | undefined;
      position?: "absolute" | "fixed" | "relative" | "sticky" | undefined;
    }>().toEqualTypeOf<
      Simplify<
        OmitProps<
          Props,
          Pick<typeof descriptors, "grid">,
          { shortcuts: "grid" }
        >
      >
    >();
  });
});
