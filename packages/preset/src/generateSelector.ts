import type { Descriptor, GenericTheme } from "@unocss-box-component/types";

import {
  findDescriptorByPropertyName,
  generateKebabCasedClassName,
  getPropertyValueFromDescriptor,
} from "@unocss-box-component/utils";
import { toEscapedSelector } from "@unocss/core";

export function generateSelector<Theme extends GenericTheme = GenericTheme>({
  selector,
  descriptors,
  propertyShortcutToNameMap,
}: {
  selector: string;
  descriptors: Record<string, Descriptor<Theme>>;
  propertyShortcutToNameMap: Record<string, string>;
}) {
  const [prefixedProperty = "", ...rest] = selector.slice(1).split("__");
  const descriptor = findDescriptorByPropertyName({
    propertyName: prefixedProperty.slice(prefixedProperty.lastIndexOf(":") + 1),
    descriptors,
  });
  const normalizedSelector = descriptor
    ? `.${prefixedProperty}__${getPropertyValueFromDescriptor({
        descriptor,
        value: rest.join("__"),
      })}`
    : selector;

  return toEscapedSelector(
    generateKebabCasedClassName({
      selector: normalizedSelector,
      propertyShortcutToNameMap,
    }),
  );
}
