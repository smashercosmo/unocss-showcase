import type { ClassNameScheme } from "@unocss-box-component/utils";

import { toEscapedSelector } from "@unocss/core";

/**
 * Renames the selector of a utility to the class name Box renders for the same
 * prop: `.md\:columns__1fr\ 2fr` → `.md\:grid-template-columns__1fr_2fr`.
 * Selectors that aren't of a style prop (e.g. from other presets) are left as
 * they are.
 */
export function generateSelector({
  selector,
  classNameScheme,
}: {
  selector: string;
  classNameScheme: ClassNameScheme;
}): string {
  if (!selector.startsWith(".")) return selector;

  const className = classNameScheme.fromUtility(unescapeCss(selector.slice(1)));
  return className === undefined ? selector : toEscapedSelector(className);
}

/**
 * Reverses CSS escaping: `md\:columns__1fr\ 2fr` → `md:columns__1fr 2fr`.
 * Hex escapes aren't handled: UnoCSS only writes them for a leading digit, and
 * neither property nor breakpoint names can start with one.
 */
function unescapeCss(value: string): string {
  return value.replace(/\\(.)/g, "$1");
}
