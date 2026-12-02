import type { Descriptor, GenericTheme } from "@unocss-box-component/types";
import type { DynamicRule } from "@unocss/core";

import {
  camelCaseToKebabCase,
  dropPixelUnit,
} from "@unocss-box-component/utils";

export function convertUnitlessNumberToPixelValue(value: string) {
  return /^-?[0-9]+$/.test(value) && value !== "0" ? `${value}px` : value;
}

function generateRule<Theme extends GenericTheme = GenericTheme>({
  property,
  shortcut,
  fallback,
  token,
  values,
  isUnitlessNumberAShortcutForPixelValue,
}: { property: string } & Omit<
  Exclude<Descriptor<Theme>["properties"][number], string>,
  "name"
> &
  Omit<Descriptor<Theme>, "properties">): DynamicRule<Theme> {
  return [
    new RegExp(`^(?:${[property].concat(shortcut ?? []).join("|")})__(.*)$`),
    ([, matchedValue = ""]) => {
      const rawValue = isUnitlessNumberAShortcutForPixelValue
        ? dropPixelUnit(matchedValue)
        : matchedValue;
      const isExplicitlyDefinedValue = values?.map(String).includes(rawValue);
      const value =
        token && !isExplicitlyDefinedValue
          ? `var(--${camelCaseToKebabCase(token)}__${rawValue})`
          : isUnitlessNumberAShortcutForPixelValue
            ? convertUnitlessNumberToPixelValue(rawValue)
            : rawValue;

      return {
        ...(fallback ? { [camelCaseToKebabCase(fallback)]: value } : undefined),
        [camelCaseToKebabCase(property)]: value,
      };
    },
  ];
}

export function generateRulesFromDescriptors<
  Theme extends GenericTheme = GenericTheme,
>(descriptors: Record<string, Descriptor<Theme>>) {
  return Object.values(descriptors).flatMap(({ properties, ...rest }) => {
    return properties.map((property) => {
      const { name, ...propertyOptions } =
        typeof property === "string" ? { name: property } : property;

      return generateRule({
        property: name,
        ...propertyOptions,
        ...rest,
      });
    });
  });
}
