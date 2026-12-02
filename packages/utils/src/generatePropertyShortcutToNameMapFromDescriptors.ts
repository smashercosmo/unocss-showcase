import type { Descriptor, GenericTheme } from "@unocss-box-component/types";

export function generatePropertyShortcutToNameMapFromDescriptors<
  Theme extends GenericTheme = GenericTheme,
>(descriptors: Record<string, Descriptor<Theme>>) {
  const shortcutsMap: Record<string, string> = {};

  for (const descriptor of Object.values(descriptors)) {
    for (const property of descriptor.properties) {
      if (
        typeof property === "object" &&
        "shortcut" in property &&
        property.shortcut
      ) {
        shortcutsMap[property.shortcut] = property.name;
      }
    }
  }

  return shortcutsMap;
}
