import { descriptors, theme } from "@unocss-box-component/defaults";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

import { createBoxComponent } from "./index.ts";

export const Box = createBoxComponent({
  descriptors,
  theme,
});

it("should generate correct class names for shortcuts", () => {
  const output = renderToStaticMarkup(
    createElement(
      Box,
      {
        areas: '"header header" "content content" "footer footer"',
        area: "header",
        columns: "200px 1fr 200px",
        rows: "100px 50px",
        autoRows: "auto",
      },
      "Hello",
    ),
  );
  expect(output).toMatchInlineSnapshot(
    `"<div class="grid-template-areas__&#x27;header_header&#x27;_&#x27;content_content&#x27;_&#x27;footer_footer&#x27; grid-area__header grid-template-columns__200px_1fr_200px grid-template-rows__100px_50px grid-auto-rows__auto">Hello</div>"`,
  );
});

it("should render the same class for 300 and 300px, and keep other units", () => {
  const output = renderToStaticMarkup(
    createElement(Box, {
      blockSize: "100px",
      maxInlineSize: "40rem",
      inlineSize: 300,
      "md:minInlineSize": "50%",
      "md:minBlockSize": "300px",
    }),
  );
  expect(output).toBe(
    `<div class="block-size__100 max-inline-size__40rem inline-size__300 md:min-inline-size__50% md:min-block-size__300"></div>`,
  );
});

it("should encode whitespace in values as underscores", () => {
  const output = renderToStaticMarkup(
    createElement(Box, {
      columns: "200px   minmax(900px, 1fr) 100px",
      row: "1 / -1",
      areas: '"side-bar main"',
    }),
  );
  expect(output).toBe(
    `<div class="grid-template-columns__200px_minmax(900px,1fr)_100px grid-row__1/-1 grid-template-areas__&#x27;side-bar_main&#x27;"></div>`,
  );
});

it("should style the child with asChild, keeping the child's own props", () => {
  const props = {
    asChild: true as const,
    area: "header",
    "data-source": "box",
    children: createElement(
      "button",
      { className: "btn", "data-source": "child" },
      "Click",
    ),
  };
  expect(renderToStaticMarkup(createElement(Box, props))).toBe(
    `<button class="btn grid-area__header" data-source="child">Click</button>`,
  );
});

it("should not pass `asChild={false}` to the element", () => {
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    expect(
      renderToStaticMarkup(
        createElement(Box, { asChild: false, padding: "sm" }, "Hello"),
      ),
    ).toBe(`<div class="padding__sm">Hello</div>`);
    expect(consoleError).not.toHaveBeenCalled();
  } finally {
    consoleError.mockRestore();
  }
});
