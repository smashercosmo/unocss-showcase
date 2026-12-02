import { describe, expect, it } from "vitest";

import { findDescriptorByPropertyName } from "./findDescriptorByPropertyName.js";

describe("findDescriptorByPropertyName", () => {
  const descriptors = {
    sizes: { properties: ["inlineSize", "blockSize"] },
    grid: {
      properties: [{ name: "gridTemplateColumns", shortcut: "columns" }],
    },
  };

  it("should find descriptors by property name or shortcut", () => {
    const result = ["blockSize", "gridTemplateColumns", "columns", "color"].map(
      (propertyName) =>
        findDescriptorByPropertyName({ propertyName, descriptors }),
    );
    expect(result).toEqual([
      descriptors.sizes,
      descriptors.grid,
      descriptors.grid,
      undefined,
    ]);
  });
});
