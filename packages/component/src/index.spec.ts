import { descriptors, theme } from "@unocss-box-component/defaults";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";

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
    `"<div class="grid-template-areas__&quot;header-header&quot;-&quot;content-content&quot;-&quot;footer-footer&quot; grid-area__header grid-template-columns__200px-1fr-200px grid-template-rows__100px-50px grid-auto-rows__auto">Hello</div>"`,
  );
});
