import type { Descriptor, GenericTheme } from "@unocss-box-component/types";

import { camelCaseToKebabCase } from "./camelCaseToKebabCase.js";
import { dropPixelUnit } from "./dropPixelUnit.js";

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
};

const SEPARATOR = "__";

type StyleProperty = {
  /** The camelCased CSS property, e.g. `gridTemplateColumns`. */
  name: string;
  isUnitlessNumberAShortcutForPixelValue: boolean;
};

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
  const styleProperties = indexStyleProperties(descriptors);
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
      className: `${prefix}${camelCaseToKebabCase(property.name)}${SEPARATOR}${encodeValue(String(value), property)}`,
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

    fromUtility(utility) {
      // Split at the first `__` only: values may contain `__` themselves.
      const separatorIndex = utility.indexOf(SEPARATOR);
      if (separatorIndex <= 0) return undefined;

      const encoded = encode(
        utility.slice(0, separatorIndex),
        utility.slice(separatorIndex + SEPARATOR.length),
      );
      return encoded.kind === "className" ? encoded.className : undefined;
    },
  };
}

/**
 * The utility of a class name Box rendered, for UnoCSS to match against the
 * preset's rules: `md:grid-template-columns__1fr_2fr` →
 * `md:gridTemplateColumns__1fr 2fr`. `undefined` when it isn't of the scheme.
 *
 * Needs no descriptors: whitespace is always encoded as a single `_`, so only
 * single underscores are decoded and `var(--sidebar__width)` stays as it is.
 */
export function decodeClassName(className: string): string | undefined {
  const separatorIndex = className.indexOf(SEPARATOR);
  if (separatorIndex <= 0) return undefined;

  const value = className
    .slice(separatorIndex + SEPARATOR.length)
    .replace(/(?<!_)_(?!_)/g, " ");
  if (!value) return undefined;

  const prop = className.slice(0, separatorIndex);
  const prefixLength = prop.lastIndexOf(":") + 1;

  return `${prop.slice(0, prefixLength)}${kebabCaseToCamelCase(prop.slice(prefixLength))}${SEPARATOR}${value}`;
}

/**
 * `300px` and `300` share a class when unitless numbers mean pixels; spaces
 * around `,` and `/` are dropped and the remaining whitespace becomes `_`. (`_`
 * and not `-`, because CSS values contain hyphens, as in `1 / -1`.)
 */
function encodeValue(value: string, property: StyleProperty): string {
  const trimmed = value.trim();
  return (
    property.isUnitlessNumberAShortcutForPixelValue
      ? dropPixelUnit(trimmed)
      : trimmed
  )
    .replace(/\s*([,/])\s*/g, "$1")
    .replace(/\s+/g, "_");
}

function kebabCaseToCamelCase(str: string): string {
  return str.replace(/-([a-z0-9])/g, (_, char: string) => char.toUpperCase());
}

/** Every property name and shortcut, mapped to the property it styles. */
function indexStyleProperties<Theme extends GenericTheme>(
  descriptors: Record<string, Descriptor<Theme>>,
): Map<string, StyleProperty> {
  const index = new Map<string, StyleProperty>();

  for (const descriptor of Object.values(descriptors)) {
    for (const property of descriptor.properties) {
      const name = typeof property === "string" ? property : property.name;
      const shortcut =
        typeof property === "string" ? undefined : property.shortcut;
      const styleProperty: StyleProperty = {
        name,
        isUnitlessNumberAShortcutForPixelValue:
          descriptor.isUnitlessNumberAShortcutForPixelValue ?? false,
      };

      // The first descriptor to name a property wins.
      for (const key of shortcut ? [name, shortcut] : [name]) {
        if (!index.has(key)) index.set(key, styleProperty);
      }
    }
  }

  return index;
}
