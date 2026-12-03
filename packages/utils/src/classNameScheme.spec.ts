import { descriptors, theme } from "@unocss-box-component/defaults";
import { describe, expect, it } from "vitest";

import {
  createClassNameScheme,
  toUtility,
  utilityPattern,
} from "./classNameScheme.js";

const scheme = createClassNameScheme({
  descriptors,
  breakpoints: Object.keys(theme.breakpoints),
});

describe("fromProps", () => {
  it("should turn style props into class names and pass the other props through", () => {
    const onClick = () => {};
    expect(
      scheme.fromProps({
        padding: "lg",
        "md:columns": "1fr 2fr",
        id: "main",
        "data-testid": "card",
        onClick,
        children: "Hello",
        color: undefined,
      }),
    ).toEqual({
      className: "padding__lg md:grid-template-columns__1fr_2fr",
      rest: { id: "main", "data-testid": "card", onClick, children: "Hello" },
    });
  });

  it("should drop breakpoint-prefixed props that can't be styled", () => {
    expect(
      scheme.fromProps({
        "huge:padding": "lg",
        "md:unknown": "x",
        "md:hover:padding": "lg",
      }),
    ).toEqual({ className: "", rest: {} });
  });

  it("should accept any prefix when no breakpoints are given", () => {
    const anyPrefix = createClassNameScheme({ descriptors });
    expect(anyPrefix.fromProps({ "huge:padding": "lg" }).className).toBe(
      "huge:padding__lg",
    );
  });

  it("should encode values", () => {
    const { className } = scheme.fromProps({
      columns: "200px   minmax(900px, 1fr) 100px",
      row: "1 / -1",
      areas: '"side-bar main"',
      inlineSize: 300,
      blockSize: "300px",
      maxInlineSize: "40rem",
      "md:minInlineSize": "-8px",
      gridColumn: "300px",
      margin: 0,
      padding: " lg ",
    });
    expect(className.split(" ")).toEqual([
      "grid-template-columns__200px_minmax(900px,1fr)_100px",
      "grid-row__1/-1",
      "grid-template-areas__'side-bar_main'",
      "inline-size__300",
      "block-size__300",
      "max-inline-size__40rem",
      "md:min-inline-size__-8",
      // `px` is only dropped where unitless numbers mean pixels.
      "grid-column__300px",
      "margin__0",
      "padding__lg",
    ]);
  });
});

describe("quotes", () => {
  it("should write double quotes as single quotes, unless the value has one", () => {
    expect(
      ['"a b" "c d"', `"don't"`].map(
        (areas) => scheme.fromProps({ areas }).className,
      ),
    ).toEqual([
      "grid-template-areas__'a_b'_'c_d'",
      `grid-template-areas__"don't"`,
    ]);
  });
});

describe("fromUtility", () => {
  it("should give the class name Box renders for the same style prop", () => {
    expect(
      [
        "md:direction__row",
        "columns__repeat(3, 1fr)",
        "inlineSize__300px",
        "xxl:padding__lg",
        "inlineSize__var(--sidebar__width)",
      ].map((utility) => scheme.fromUtility(utility)),
    ).toEqual([
      "md:flex-direction__row",
      "grid-template-columns__repeat(3,1fr)",
      "inline-size__300",
      "xxl:padding__lg",
      "inline-size__var(--sidebar__width)",
    ]);
  });

  it("should return undefined for anything that isn't a style prop", () => {
    expect(
      ["unknown", "padding", "__lg", "fooBar__baz qux"].map((utility) =>
        scheme.fromUtility(utility),
      ),
    ).toEqual([undefined, undefined, undefined, undefined]);
  });
});

describe("fromClassName", () => {
  it("should turn a class name back into its utility", () => {
    expect(
      [
        "md:grid-template-columns__200px_minmax(900px,1fr)_100px",
        "grid-template-areas__'side-bar_main'",
        "inline-size__var(--sidebar__width)",
        "xxl:border-start-end-radius__lg",
      ].map((className) => scheme.fromClassName(className)),
    ).toEqual([
      "md:gridTemplateColumns__200px minmax(900px,1fr) 100px",
      "gridTemplateAreas__'side-bar main'",
      "inlineSize__var(--sidebar__width)",
      "xxl:borderStartEndRadius__lg",
    ]);
  });

  it("should return undefined for any class Box wouldn't render", () => {
    expect(
      [
        "card",
        "grid-area__",
        "__lg",
        // Not a style property.
        "card__title",
        // Not the class Box renders: it drops `px` and kebab-cases.
        "padding__300px",
        "gridTemplateColumns__1fr",
        // Not a breakpoint.
        "huge:padding__lg",
      ].map((className) => scheme.fromClassName(className)),
    ).toEqual(Array(7).fill(undefined));
  });
});

describe("utilities", () => {
  it("should be matched by the pattern of their props, value captured whole", () => {
    const pattern = utilityPattern(["gridTemplateColumns", "columns"]);
    expect(
      [
        toUtility("columns", "1fr 2fr"),
        toUtility("gridTemplateColumns", "var(--sidebar__width)"),
        toUtility("rows", "1fr"),
        toUtility("templateColumns", "1fr"),
      ].map((utility) => pattern.exec(utility)?.[1]),
    ).toEqual(["1fr 2fr", "var(--sidebar__width)", undefined, undefined]);
  });

  it("should match prop names literally", () => {
    expect(utilityPattern(["a.b"]).test(toUtility("axb", 1))).toBe(false);
  });
});

describe("round trip", () => {
  const props = Object.values(descriptors).flatMap(({ properties }) =>
    properties.flatMap((property) =>
      typeof property === "string"
        ? [property]
        : [
            property.name,
            ...("shortcut" in property ? [property.shortcut] : []),
          ],
    ),
  );
  const prefixes = ["", "md:", "xxl:"];
  const values = [
    "lg",
    300,
    "300px",
    "-8px",
    "1fr 2fr",
    "repeat(3, 1fr)",
    "1 / -1",
    '"header header" "main aside"',
    "var(--sidebar__width)",
  ];
  const cases = props.flatMap((prop) =>
    prefixes.flatMap((prefix) =>
      values.map((value) => ({ prop: `${prefix}${prop}`, value })),
    ),
  );

  // Build time: the extractor reads the prop from source as a utility, and
  // the preset renames the utility's selector to its class name.
  it("should give the preset's selector the class name Box renders", () => {
    const mismatches = cases.flatMap(({ prop, value }) => {
      const { className } = scheme.fromProps({ [prop]: value });
      const fromUtility = scheme.fromUtility(toUtility(prop, value));
      return fromUtility === className
        ? []
        : [{ prop, value, className, fromUtility }];
    });
    expect(mismatches).toEqual([]);
  });

  // Runtime mode: the extractor reads the class name Box rendered.
  it("should decode every class name Box renders back to the same class name", () => {
    const mismatches = cases.flatMap(({ prop, value }) => {
      const { className } = scheme.fromProps({ [prop]: value });
      const utility = scheme.fromClassName(className);
      const roundTripped = utility && scheme.fromUtility(utility);
      return roundTripped === className
        ? []
        : [{ prop, value, className, utility, roundTripped }];
    });
    expect(mismatches).toEqual([]);
  });
});
