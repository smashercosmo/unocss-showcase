import { describe, expect, it } from "vitest";

import { generateSelector } from "./generateSelector.ts";

describe("generateSelector", () => {
  const descriptors = {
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
  };

  it("should kebab-case properties, resolve shortcuts and drop px from pixel values", () => {
    const result = [
      ".inlineSize__300px",
      ".md\\:inlineSize__-8px",
      ".maxInlineSize__40rem",
      ".md\\:direction__row",
      ".columns__200px\\ minmax\\(0\\,\\ 1fr\\)",
      ".unknown",
    ].map((selector) =>
      generateSelector({
        selector,
        descriptors,
        propertyShortcutToNameMap: {
          direction: "flexDirection",
          columns: "gridTemplateColumns",
        },
      }),
    );
    expect(result).toMatchInlineSnapshot(`
      [
        ".inline-size__300",
        ".md\\:inline-size__-8",
        ".max-inline-size__40rem",
        ".md\\:flex-direction__row",
        ".grid-template-columns__200px_minmax\\(0\\,1fr\\)",
        ".unknown",
      ]
    `);
  });
});
