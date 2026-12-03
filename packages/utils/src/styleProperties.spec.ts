import { describe, expect, it } from "vitest";

import { createStyleProperties } from "./styleProperties.js";

const theme = {
  space: { sm: "0.5rem", lg: "1rem" },
  borderRadius: { md: "0.25rem", full: "50%" },
};

const properties = createStyleProperties({
  sizes: {
    properties: ["inlineSize", "maxInlineSize"],
    isUnitlessNumberAShortcutForPixelValue: true,
  },
  margins: {
    properties: ["margin"],
    token: "space",
    values: [0, 1, "auto"],
    isUnitlessNumberAShortcutForPixelValue: true,
  },
  borderRadiuses: {
    properties: ["borderRadius"],
    token: "borderRadius",
  },
  grid: {
    properties: [{ name: "gridTemplateColumns", shortcut: "columns" }],
  },
  overflows: {
    properties: [{ name: "overflowBlock", fallback: "overflowY" }],
    values: ["auto", "hidden"],
  },
  // Names a prop again: the first descriptor keeps it.
  more: { properties: ["margin", "position"] },
});

function get(propName: string) {
  const property = properties.get(propName);
  if (!property) throw new Error(`No style property for ${propName}`);
  return property;
}

describe("get", () => {
  it("should find properties by name or shortcut", () => {
    expect(
      ["inlineSize", "gridTemplateColumns", "columns", "color"].map(
        (propName) => properties.get(propName)?.name,
      ),
    ).toEqual([
      "inlineSize",
      "gridTemplateColumns",
      "gridTemplateColumns",
      undefined,
    ]);
  });

  it("should keep the first descriptor's property when a name repeats", () => {
    expect(get("margin").declarations("lg")).toEqual({
      margin: "var(--space__lg)",
    });
  });
});

describe("all", () => {
  it("should list every property of every descriptor, in order", () => {
    expect(
      properties
        .all()
        .map(
          ({ propNames, cssName }) => `${propNames.join(" | ")} → ${cssName}`,
        ),
    ).toEqual([
      "inlineSize → inline-size",
      "maxInlineSize → max-inline-size",
      "margin → margin",
      "borderRadius → border-radius",
      "gridTemplateColumns | columns → grid-template-columns",
      "overflowBlock → overflow-block",
      "margin → margin",
      "position → position",
    ]);
  });
});

describe("normalizeValue", () => {
  it("should drop px from whole pixel numbers where unitless numbers mean pixels", () => {
    expect(
      [
        300,
        "300px",
        "-8px",
        "0px",
        "1.5px",
        "40rem",
        "1px solid",
        " 12px ",
      ].map((value) => get("inlineSize").normalizeValue(value)),
    ).toEqual(["300", "300", "-8", "0", "1.5px", "40rem", "1px solid", "12"]);
  });

  it("should keep px elsewhere", () => {
    expect(get("columns").normalizeValue(" 300px 1fr ")).toBe("300px 1fr");
  });
});

describe("declarations", () => {
  it("should kebab-case the property", () => {
    expect(get("columns").declarations("1fr 2fr")).toEqual({
      "grid-template-columns": "1fr 2fr",
    });
  });

  it("should turn unitless numbers into pixels where they mean pixels", () => {
    expect(
      [300, "300px", "-8", 0, "40rem"].map(
        (value) => get("inlineSize").declarations(value)["inline-size"],
      ),
    ).toEqual(["300px", "300px", "-8px", "0", "40rem"]);
  });

  it("should turn token values into kebab-cased CSS variables, unchecked", () => {
    expect([
      get("margin").declarations("lg"),
      get("borderRadius").declarations("full"),
      get("margin").declarations("huge"),
    ]).toEqual([
      { margin: "var(--space__lg)" },
      { "border-radius": "var(--border-radius__full)" },
      { margin: "var(--space__huge)" },
    ]);
  });

  it("should use explicit values as they are, in pixels where numbers mean pixels", () => {
    expect(
      [0, 1, "1px", "auto"].map((value) => get("margin").declarations(value)),
    ).toEqual([
      { margin: "0" },
      { margin: "1px" },
      { margin: "1px" },
      { margin: "auto" },
    ]);
  });

  it("should declare the fallback property first", () => {
    expect(Object.entries(get("overflowBlock").declarations("hidden"))).toEqual(
      [
        ["overflow-y", "hidden"],
        ["overflow-block", "hidden"],
      ],
    );
  });
});

describe("values", () => {
  it("should list explicit values, then the keys of the token group", () => {
    expect(
      ["margin", "borderRadius", "overflowBlock", "inlineSize"].map(
        (propName) => get(propName).values(theme),
      ),
    ).toEqual([
      ["0", "1", "auto", "sm", "lg"],
      ["md", "full"],
      ["auto", "hidden"],
      [],
    ]);
  });

  it("should list only explicit values when the theme lacks the token group", () => {
    expect(get("margin").values({})).toEqual(["0", "1", "auto"]);
  });
});
