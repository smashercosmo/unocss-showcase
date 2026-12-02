import { describe, expect, it } from "vitest";

import { dropPixelUnit } from "./dropPixelUnit.js";

describe("dropPixelUnit", () => {
  it("should drop px from integers only", () => {
    const result = [
      "300px",
      "300",
      "-8px",
      "0px",
      "1.5px",
      "40rem",
      "1px solid",
    ].map(dropPixelUnit);
    expect(result).toEqual([
      "300",
      "300",
      "-8",
      "0",
      "1.5px",
      "40rem",
      "1px solid",
    ]);
  });
});
