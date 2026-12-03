import { createClassNameScheme } from "@unocss-box-component/utils";
import { describe, expect, it } from "vitest";

import { generateSelector } from "./generateSelector.ts";

describe("generateSelector", () => {
  const classNameScheme = createClassNameScheme({
    descriptors: {
      sizes: {
        properties: ["inlineSize", "maxInlineSize"],
        isUnitlessNumberAShortcutForPixelValue: true,
      },
      flexDirection: {
        properties: [{ name: "flexDirection", shortcut: "direction" }],
      },
      grid: {
        properties: [{ name: "gridTemplateColumns", shortcut: "columns" }],
      },
    },
  });

  it("should kebab-case properties, resolve shortcuts and drop px from pixel values", () => {
    const result = [
      ".inlineSize__300px",
      ".md\\:inlineSize__-8px",
      ".maxInlineSize__40rem",
      ".md\\:direction__row",
      ".columns__200px\\ minmax\\(0\\,\\ 1fr\\)",
    ].map((selector) => generateSelector({ selector, classNameScheme }));
    expect(result).toMatchInlineSnapshot(`
      [
        ".inline-size__300",
        ".md\\:inline-size__-8",
        ".max-inline-size__40rem",
        ".md\\:flex-direction__row",
        ".grid-template-columns__200px_minmax\\(0\\,1fr\\)",
      ]
    `);
  });

  it("should leave selectors that aren't of a style prop as they are", () => {
    const selectors = [
      ".unknown",
      ".fooBar__baz\\ qux",
      ".hover\\:bg-red-500",
      '[padding~="lg"]',
    ];
    expect(
      selectors.map((selector) =>
        generateSelector({ selector, classNameScheme }),
      ),
    ).toEqual(selectors);
  });
});
