import type { Descriptor, GenericTheme } from "@unocss-box-component/types";

export function findDescriptorByPropertyName<Theme extends GenericTheme>({
  propertyName,
  descriptors,
}: {
  propertyName: string;
  descriptors: Record<string, Descriptor<Theme>>;
}): Descriptor<Theme> | undefined {
  return Object.values(descriptors).find(({ properties }) => {
    return properties.some((property) => {
      const { name } =
        typeof property === "string" ? { name: property } : property;
      const shortcut =
        typeof property === "object" && "shortcut" in property
          ? property.shortcut
          : undefined;
      return propertyName === name || propertyName === shortcut;
    });
  });
}
