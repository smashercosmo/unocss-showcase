import { describe, expect, it } from "vitest";

import { generateSafeListFromDescriptors } from "./generateSafeListFromDescriptors.ts";

describe("generateSafeListFromDescriptors", () => {
  it("should generate safelist from descriptors", () => {
    const theme = {
      space: {
        sm: "0.5rem",
        md: "0.75rem",
        lg: "1rem",
      },
      borderRadius: {
        sm: "0.125rem",
        md: "0.25rem",
        full: "50%",
      },
    };
    const callbacks = generateSafeListFromDescriptors({
      descriptors: [
        {
          properties: [
            { name: "borderRadius" },
            "borderEndEndRadius",
            "borderStartStartRadius",
          ],
          token: "borderRadius",
          values: [0, 1],
        },
        {
          properties: ["margin"],
          token: "space",
        },
        {
          properties: ["position"],
          values: ["relative", "absolute"],
        },
        {
          properties: ["backgroundColor"],
          token: "color",
        },
      ],
    });
    const result = callbacks.flatMap((callback) => callback({ theme }));
    expect(result).toMatchInlineSnapshot(`
      [
        "borderRadius__0",
        "borderRadius__1",
        "borderRadius__sm",
        "borderRadius__md",
        "borderRadius__full",
        "borderEndEndRadius__0",
        "borderEndEndRadius__1",
        "borderEndEndRadius__sm",
        "borderEndEndRadius__md",
        "borderEndEndRadius__full",
        "borderStartStartRadius__0",
        "borderStartStartRadius__1",
        "borderStartStartRadius__sm",
        "borderStartStartRadius__md",
        "borderStartStartRadius__full",
        "margin__sm",
        "margin__md",
        "margin__lg",
        "position__relative",
        "position__absolute",
      ]
    `);
  });
});
