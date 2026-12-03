import { createClassNameScheme } from "@unocss-box-component/utils";
import { expect, it, describe } from "vitest";

import { extract } from "./index.ts";

const classNameScheme = createClassNameScheme({
  descriptors: {
    display: { properties: ["display"] },
    colors: { properties: ["backgroundColor"], token: "color" },
    sizes: {
      properties: ["inlineSize"],
      isUnitlessNumberAShortcutForPixelValue: true,
    },
    grid: {
      properties: [
        { name: "gridTemplateColumns", shortcut: "columns" },
        { name: "gridTemplateAreas", shortcut: "areas" },
        { name: "gridRow", shortcut: "row" },
        { name: "gridArea", shortcut: "area" },
      ],
    },
  },
});

describe("Extractor", () => {
  it("should extract prop-value pairs from code", () => {
    const result = extract({
      code: `
      <div color="red">
        <Box size={300} />
      </div>  
    `,
    });
    expect(result).toMatchInlineSnapshot(`
      [
        "color__red",
        "size__300",
      ]
    `);
  });

  it("should extract only from specified components", () => {
    const result = extract({
      code: `
      <div color="red">
        <Box size={300} />
      </div>  
    `,
      components: ["Box"],
    });
    expect(result).toMatchInlineSnapshot(`
      [
        "size__300",
      ]
    `);
  });

  it("should ignore boolean props", () => {
    const result = extract({
      code: `
      <Box inline hidden size={300} inert />
    `,
    });
    expect(result).toMatchInlineSnapshot(`
      [
        "size__300",
      ]
    `);
  });

  it("should handle single quotes, double quotes and backticks", () => {
    const result = extract({
      code: `
      <Box size="300rem" color='red' position={\`relative\`} />
    `,
    });
    expect(result).toMatchInlineSnapshot(`
      [
        "size__300rem",
        "color__red",
        "position__relative",
      ]
    `);
  });

  it("should handle camelCased props", () => {
    const result = extract({
      code: `
      <Box inlineSize="300rem" />
    `,
    });
    expect(result).toMatchInlineSnapshot(`
      [
        "inlineSize__300rem",
      ]
    `);
  });

  it("should handle arbitrary spaces and line breaks", () => {
    const result = extract({
      code: `
      <Box  
         inlineSize  =   "300rem" 
         
         blockSize   =   "300rem" 
       />
    `,
    });
    expect(result).toMatchInlineSnapshot(`
      [
        "inlineSize__300rem",
        "blockSize__300rem",
      ]
    `);
  });

  it("should handle spaces in prop values", () => {
    const result = extract({
      code: `
      <Box
        gridTemplateAreas='"header header" "content content" "footer footer"'
        gridTemplateColumns="200px 1fr 200px"
      />
    `,
    });
    expect(result).toMatchInlineSnapshot(`
      [
        "gridTemplateAreas__"header header" "content content" "footer footer"",
        "gridTemplateColumns__200px 1fr 200px",
      ]
    `);
  });

  it("should handle variants", () => {
    const result = extract({
      code: `
      <Box
        md:size={300}
      />
    `,
    });
    expect(result).toMatchInlineSnapshot(`
      [
        "md:size__300",
      ]
    `);
  });

  it("should handle attribute names with digits, underscores and hyphens", () => {
    const result = extract({
      code: `<Box xl2:padding="lg" md-up:gap="sm" data-test1="card" _private="x" margin="xs" />`,
      components: ["Box"],
    });
    expect(result).toEqual([
      "xl2:padding__lg",
      "md-up:gap__sm",
      "data-test1__card",
      "_private__x",
      "margin__xs",
    ]);
  });

  it("should handle expressions", () => {
    const result = extract({
      code: `
      <Box
        gridTemplateColumns={condition1 ? "200px minmax(900px, 1fr) 100px" : (condition2 || "repeat(3, 1fr)")}
        gridRow={condition3 && "span 2"}
        gridColumn={condition4 ? "span 3" : 1}
        display={condition5 ? "none" : undefined}
      />
    `,
    });
    expect(result).toMatchInlineSnapshot(`
      [
        "gridTemplateColumns__200px minmax(900px, 1fr) 100px",
        "gridTemplateColumns__repeat(3, 1fr)",
        "gridRow__span 2",
        "gridColumn__span 3",
        "gridColumn__1",
        "display__none",
      ]
    `);
  });

  it("should skip expressions which evaluation result is unpredictable", () => {
    const result = extract({
      code: `
      <Box color={expression5 ? getColor({ variant }) : "red"} />
    `,
    });
    expect(result).toMatchInlineSnapshot(`[]`);
  });

  it("should not extract duplicates", () => {
    const result = extract({
      code: `
      <Box display="block" display="block" />
    `,
    });
    expect(result).toMatchInlineSnapshot(`
      [
        "display__block",
      ]
    `);
  });

  it("should read class names Box rendered on any element, skipping others", () => {
    const result = extract({
      code: `
      <div class="display__grid background-color__gray-500 card__title">
        <Box display="block" />
      </div>
    `,
      components: ["Grid"],
      classNameScheme,
    });
    expect(result).toEqual(["display__grid", "backgroundColor__gray-500"]);
  });

  it("should decode class names rendered by Box back to prop values", () => {
    // `@unocss/runtime` passes `outerHTML`, where attribute values are HTML-escaped.
    const result = extract({
      code: `<div class="card grid-template-columns__200px_minmax(900px,1fr)_100px md:grid-template-areas__'side-bar_main' grid-template-areas__&quot;don't&quot; inline-size__var(--sidebar__width) grid-row__1/-1 grid-area__"></div>`,
      classNameScheme,
    });
    expect(result).toMatchInlineSnapshot(`
      [
        "gridTemplateColumns__200px minmax(900px,1fr) 100px",
        "md:gridTemplateAreas__'side-bar main'",
        "gridTemplateAreas__"don't"",
        "inlineSize__var(--sidebar__width)",
        "gridRow__1/-1",
      ]
    `);
  });

  it("should ignore class attributes without a class name scheme", () => {
    expect(extract({ code: `<div class="display__grid"></div>` })).toEqual([]);
  });
});
