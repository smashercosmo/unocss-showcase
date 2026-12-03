import type { Descriptor, GenericTheme } from "@unocss-box-component/types";

/** One CSS property a descriptor describes, with the rules for its values. */
export type StyleProperty = {
  /** CamelCased, as written in the descriptor: `gridTemplateColumns`. */
  name: string;
  /** Kebab-cased, as written in CSS: `grid-template-columns`. */
  cssName: string;
  /** The style props that address it: its name, then its shortcut if any. */
  propNames: readonly string[];
  /**
   * The canonical form of a value, shared by class names and CSS: trimmed, and
   * `300px` → `300` where unitless numbers mean pixels.
   */
  normalizeValue(value: string | number): string;
  /**
   * The CSS declarations for a value, a fallback property first:
   *
   * - An explicit value (`values`) is used as it is: `auto` → `auto`.
   * - Any other value of a token property becomes its CSS variable: `lg` →
   *   `var(--space__lg)`. The key isn't checked against the theme.
   * - A unitless number becomes pixels where they mean pixels: `300` → `300px`.
   */
  declarations(value: string | number): Record<string, string>;
  /** Every value it accepts: its explicit `values`, then its token's keys. */
  values(theme: GenericTheme): string[];
};

export type StyleProperties = {
  /** Look a property up by name or shortcut: `columns` → `gridTemplateColumns`. */
  get(propName: string): StyleProperty | undefined;
  /** Every property of every descriptor, in order. */
  all(): readonly StyleProperty[];
};

export function createStyleProperties<Theme extends GenericTheme>(
  descriptors:
    | Readonly<Record<string, Descriptor<Theme>>>
    | readonly Descriptor<Theme>[],
): StyleProperties {
  const all: StyleProperty[] = [];
  const byPropName = new Map<string, StyleProperty>();

  for (const descriptor of Object.values(descriptors)) {
    for (const property of descriptor.properties) {
      const styleProperty = createStyleProperty(descriptor, property);
      all.push(styleProperty);
      // The first descriptor to name a prop wins.
      for (const propName of styleProperty.propNames) {
        if (!byPropName.has(propName)) byPropName.set(propName, styleProperty);
      }
    }
  }

  return {
    get: (propName) => byPropName.get(propName),
    all: () => all,
  };
}

function createStyleProperty<Theme extends GenericTheme>(
  {
    token,
    values: explicitValues = [],
    isUnitlessNumberAShortcutForPixelValue: inPixels = false,
  }: Descriptor<Theme>,
  property: Descriptor<Theme>["properties"][number],
): StyleProperty {
  const { name, shortcut, fallback } =
    typeof property === "string"
      ? { name: property, shortcut: undefined, fallback: undefined }
      : property;
  const explicit = explicitValues.map(String);

  function normalizeValue(value: string | number): string {
    const trimmed = String(value).trim();
    return inPixels ? trimmed.replace(/^(-?\d+)px$/, "$1") : trimmed;
  }

  return {
    name,
    cssName: camelCaseToKebabCase(name),
    propNames: shortcut ? [name, shortcut] : [name],
    normalizeValue,

    declarations(value) {
      const normalized = normalizeValue(value);
      const cssValue =
        token && !explicit.includes(normalized)
          ? `var(--${camelCaseToKebabCase(token)}__${normalized})`
          : inPixels
            ? toPixels(normalized)
            : normalized;

      return {
        ...(fallback ? { [camelCaseToKebabCase(fallback)]: cssValue } : {}),
        [camelCaseToKebabCase(name)]: cssValue,
      };
    },

    values(theme) {
      return [...explicit, ...(token ? Object.keys(theme[token] ?? {}) : [])];
    },
  };
}

/** `300` → `300px`; `0` and anything that isn't a whole number stay as is. */
function toPixels(value: string): string {
  return /^-?\d+$/.test(value) && value !== "0" ? `${value}px` : value;
}

function camelCaseToKebabCase(str: string): string {
  return str.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}
