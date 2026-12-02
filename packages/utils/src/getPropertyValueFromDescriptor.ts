import type { Descriptor, GenericTheme } from "@unocss-box-component/types";

import { dropPixelUnit } from "./dropPixelUnit.js";

export function getPropertyValueFromDescriptor<Theme extends GenericTheme>({
  descriptor,
  value,
}: {
  descriptor: Descriptor<Theme>;
  value: string | number;
}) {
  return descriptor.isUnitlessNumberAShortcutForPixelValue
    ? dropPixelUnit(String(value))
    : String(value);
}
