import { describe, expect, it } from "vitest";

import { generateKebabCasedClassName } from "./generateKebabCasedClassName.js";

describe("generateKebabCasedClassName", () => {
  it("should generate kebab-cased selectors", () => {
    const unocssSelectors = [
      ".gridRow__1\\ \\/\\ -1",
      ".row__2\\ \\/\\ -2",
      ".gridTemplateColumns__200px\\ minmax\\(900px\\,\\ 1fr\\)\\ 100px",
      ".columns__repeat\\(3\\,\\ 1fr\\)",
      `.gridTemplateAreas__\\"header\\ header\\"\\ \\"content\\ content\\"\\ \\"footer\\ footer\\"`,
      `.areas__\\"one\\ one\\"\\ \\"two\\ two\\"\\ \\"three\\ three\\"`,
    ];

    const result = unocssSelectors.map((selector) => {
      return generateKebabCasedClassName({
        selector,
        propertyShortcutToNameMap: {
          columns: "gridTemplateColumns",
          row: "gridRow",
          areas: "gridTemplateAreas",
        },
      });
    });
    expect(result).toMatchInlineSnapshot(`
      [
        "grid-row__1/-1",
        "grid-row__2/-2",
        "grid-template-columns__200px-minmax(900px,1fr)-100px",
        "grid-template-columns__repeat(3,1fr)",
        "grid-template-areas__"header-header"-"content-content"-"footer-footer"",
        "grid-template-areas__"one-one"-"two-two"-"three-three"",
      ]
    `);
  });
});
