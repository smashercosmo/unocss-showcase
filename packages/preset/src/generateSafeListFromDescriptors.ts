import type { Descriptor, GenericTheme } from "@unocss-box-component/types";

type Options<Theme extends GenericTheme> = {
  descriptors: Descriptor<Theme>[];
};

export function generateSafeListFromDescriptors<Theme extends GenericTheme>({
  descriptors,
}: Options<Theme>) {
  return descriptors.flatMap((descriptor) => {
    const properties = descriptor.properties.map((property) => {
      return typeof property === "string" ? property : property.name;
    });
    return properties.flatMap((property) => {
      return ({ theme }: { theme: Theme }) => {
        const values = [
          ...(descriptor.values ?? []),
          // TODO print warning if token is absent in theme object
          ...(descriptor.token
            ? Object.keys(theme[descriptor.token] ?? {})
            : []),
        ];
        return values.map((value) => `${property}__${value}`);
      };
    });
  });
}
