import type { Descriptor, GenericTheme } from "@unocss-box-component/types";

import { createStyleProperties } from "./styleProperties.js";

/**
 * The class name scheme, `{breakpoint:}{css-property}__{value}`: the one rule
 * Box, the preset and the extractor follow, so that every class Box renders has
 * CSS.
 */
export type ClassNameScheme = {
  /**
   * Splits Box's props into the class names of its style props and the props to
   * pass through to the rendered element.
   *
   * `{ "md:columns": "1fr 2fr", id: "main" }` → `{ className:
   * "md:grid-template-columns__1fr_2fr", rest: { id: "main" } }`
   *
   * Props set to `undefined` are left out. A prop with a breakpoint prefix that
   * can't be styled (unknown property or breakpoint) is dropped, not passed
   * through.
   */
  fromProps(props: Readonly<Record<string, unknown>>): {
    className: string;
    rest: Record<string, unknown>;
  };
  /**
   * The class name of a utility, i.e. the class Box renders for the same style
   * prop: `md:columns__1fr 2fr` → `md:grid-template-columns__1fr_2fr`.
   * `undefined` when the utility isn't a style prop.
   */
  fromUtility(utility: string): string | undefined;
  /**
   * The utility of a class Box rendered, for UnoCSS to match against the
   * preset's rules: `md:grid-template-columns__1fr_2fr` →
   * `md:gridTemplateColumns__1fr 2fr`.
   *
   * `undefined` for any class that isn't exactly what Box would render for a
   * style prop (`card__title`, `gridTemplateColumns__1fr`), so it's safe to ask
   * about every class of every element.
   */
  fromClassName(className: string): string | undefined;
};

const SEPARATOR = "__";

type Encoded =
  | { kind: "className"; className: string }
  /** Not a style prop: pass it through. */
  | { kind: "other" }
  /** Looks like a style prop (has a breakpoint prefix) but can't be styled. */
  | { kind: "invalid" };

export function createClassNameScheme<Theme extends GenericTheme>({
  descriptors,
  breakpoints,
}: {
  descriptors: Record<string, Descriptor<Theme>>;
  /**
   * The breakpoints a prefix may name. Leave it out to accept any prefix, as
   * the preset does: UnoCSS has already matched the variant by then.
   */
  breakpoints?: Iterable<string>;
}): ClassNameScheme {
  const styleProperties = createStyleProperties(descriptors);
  const allowedBreakpoints = breakpoints ? new Set(breakpoints) : undefined;

  function encode(prop: string, value: string | number): Encoded {
    const prefixLength = prop.lastIndexOf(":") + 1;
    const prefix = prop.slice(0, prefixLength);
    const property = styleProperties.get(prop.slice(prefixLength));

    if (!property) return { kind: prefix ? "invalid" : "other" };
    if (
      prefix &&
      allowedBreakpoints &&
      !allowedBreakpoints.has(prefix.slice(0, -1))
    ) {
      return { kind: "invalid" };
    }

    return {
      kind: "className",
      className: `${prefix}${property.cssName}${SEPARATOR}${encodeValue(property.normalizeValue(value))}`,
    };
  }

  return {
    fromProps(props) {
      const classNames: string[] = [];
      const rest: Record<string, unknown> = {};

      for (const [key, value] of Object.entries(props)) {
        if (value === undefined) continue;
        if (typeof value !== "string" && typeof value !== "number") {
          rest[key] = value;
          continue;
        }

        const encoded = encode(key, value);
        if (encoded.kind === "className") classNames.push(encoded.className);
        else if (encoded.kind === "other") rest[key] = value;
      }

      return { className: classNames.join(" "), rest };
    },

    fromUtility,

    fromClassName(className) {
      const utility = decode(className);
      // A class of the scheme is one that encodes back to itself.
      return utility !== undefined && fromUtility(utility) === className
        ? utility
        : undefined;
    },
  };

  function fromUtility(utility: string): string | undefined {
    const parts = splitAtSeparator(utility);
    if (!parts) return undefined;

    const encoded = encode(...parts);
    return encoded.kind === "className" ? encoded.className : undefined;
  }
}

/**
 * Reverses the encoding without checking the property. Whitespace is always
 * encoded as a single `_`, so only single underscores are decoded and
 * `var(--sidebar__width)` stays as it is.
 */
function decode(className: string): string | undefined {
  const parts = splitAtSeparator(className);
  if (!parts) return undefined;

  const [prop, encodedValue] = parts;
  const value = encodedValue.replace(/(?<!_)_(?!_)/g, " ");
  if (!value) return undefined;

  const prefixLength = prop.lastIndexOf(":") + 1;
  return toUtility(
    `${prop.slice(0, prefixLength)}${kebabCaseToCamelCase(prop.slice(prefixLength))}`,
    value,
  );
}

/**
 * The utility of a style prop, as the extractor and the safelist write it:
 * `md:columns` + `1fr 2fr` → `md:columns__1fr 2fr`.
 */
export function toUtility(prop: string, value: string | number): string {
  return `${prop}${SEPARATOR}${value}`;
}

/**
 * Matches the utilities of a style property's props, once UnoCSS has taken off
 * the breakpoint, and captures the value:
 * `^(?:gridTemplateColumns|columns)__(.*)$`.
 */
export function utilityPattern(propNames: readonly string[]): RegExp {
  const names = propNames.map((name) =>
    name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
  return new RegExp(`^(?:${names.join("|")})${SEPARATOR}(.*)$`);
}

/** Splits at the first `__` only: values may contain `__` themselves. */
function splitAtSeparator(str: string): [string, string] | undefined {
  const index = str.indexOf(SEPARATOR);
  return index > 0
    ? [str.slice(0, index), str.slice(index + SEPARATOR.length)]
    : undefined;
}

/**
 * Spaces around `,` and `/` are dropped and the remaining whitespace becomes
 * `_`. (`_` and not `-`, because CSS values contain hyphens, as in `1 / -1`.)
 *
 * Double quotes become single quotes, which CSS reads the same: when a class
 * changes in place, `@unocss/runtime` writes `class="…"` without escaping it,
 * so a `"` would end the attribute early. A value that already contains a `'`
 * keeps its `"`.
 */
function encodeValue(value: string): string {
  const quoted = value.includes("'") ? value : value.replaceAll('"', "'");
  return quoted.replace(/\s*([,/])\s*/g, "$1").replace(/\s+/g, "_");
}

function kebabCaseToCamelCase(str: string): string {
  return str.replace(/-([a-z0-9])/g, (_, char: string) => char.toUpperCase());
}
