import type { Descriptor, GenericTheme, Simplify, UnionToIntersection } from "@unocss-box-component/types";

type DefaultValueOf<TParam> = TParam extends { defaultValue: infer D } ? D : undefined;

type PropertyKeyFor<P, TOnlyShortcuts extends boolean> = P extends string
  ? P
  : P extends { name: infer N extends string; shortcut: infer S extends string }
    ? TOnlyShortcuts extends true
      ? S
      : N | S
    : P extends { name: infer N extends string }
      ? N
      : never;

type PropertyKeysFromDescriptor<
  TTheme extends GenericTheme,
  TDescriptor extends Descriptor<TTheme>,
  TOnlyShortcuts extends boolean,
> = PropertyKeyFor<TDescriptor["properties"][number], TOnlyShortcuts>;

type ArgsFromDescriptors<
  TTheme extends GenericTheme,
  TDescriptors extends Record<string, Descriptor<TTheme>>,
  TShortcuts extends keyof TDescriptors,
  TParameters extends {
    [K in keyof TDescriptors]?: {
      defaultValue: unknown;
      include?: ReadonlyArray<PropertyKeysFromDescriptor<TTheme, TDescriptors[K], K extends TShortcuts ? true : false>>;
    };
  },
> = Simplify<
  UnionToIntersection<
    {
      [K in keyof TDescriptors]: K extends keyof TParameters
        ? Record<
            PropertyKeysFromDescriptor<TTheme, TDescriptors[K], K extends TShortcuts ? true : false>,
            DefaultValueOf<TParameters[K]>
          >
        : {}; // descriptor has no entry in `parameters` at all -> contributes nothing
    }[keyof TDescriptors]
  >
>;

export function generateStorybookArgsFromDescriptors<
  TTheme extends GenericTheme,
  TDescriptors extends Record<string, Descriptor<TTheme>>,
  const TShortcuts extends ReadonlyArray<keyof TDescriptors>,
  const TParameters extends {
    [K in keyof TDescriptors]?: {
      defaultValue: unknown;
      include?: ReadonlyArray<PropertyKeysFromDescriptor<TTheme, TDescriptors[K], K extends TShortcuts[number] ? true : false>>;
    };
  },
>({
  descriptors,
  parameters,
  shortcuts,
}: {
  descriptors: TDescriptors;
  parameters: TParameters;
  shortcuts?: TShortcuts;
}) {
  const onlyShortcutsSet = new Set<keyof TParameters>(shortcuts ?? []);
  const args: Record<string, unknown> = {};

  for (const key of Object.keys(parameters) as Array<keyof TParameters>) {
    const descriptor: Descriptor<TTheme> | undefined = descriptors[key as string];
    const defaultValue = parameters[key]?.defaultValue;
    const onlyShortcuts = onlyShortcutsSet.has(key);

    for (const property of descriptor.properties) {
      if (typeof property === "string") {
        args[property] = defaultValue;
        continue;
      }

      if (!onlyShortcuts || !(typeof property.shortcut === "string")) {
        args[property.name] = defaultValue;
      }

      if (typeof property.shortcut === "string") {
        args[property.shortcut] = defaultValue;
      }
    }
  }

  return args as ArgsFromDescriptors<TTheme, TDescriptors, TShortcuts[number], TParameters>;
}
