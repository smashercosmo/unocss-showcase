export type GenericTheme = { breakpoints?: Record<string, string> } & Record<
  string,
  Record<string, string | number>
>;

export type Descriptor<TTheme extends GenericTheme> = {
  properties: (
    | string
    | { name: string; shortcut?: string; fallback?: string }
  )[];
  token?: Extract<keyof TTheme, string>;
  values?: (string | number)[];
  isUnitlessNumberAShortcutForPixelValue?: boolean;
};

export type PropsFromDescriptor<
  TTheme extends GenericTheme,
  TDescriptor extends Descriptor<TTheme>,
  TOptions extends { shortcuts: boolean } = { shortcuts: false },
> = {
  [
    P in TDescriptor["properties"][number] as TOptions["shortcuts"] extends true
      ? P extends { shortcut: string }
        ? P["shortcut"]
        : never
      : P extends string
        ? P
        : P extends { name: string }
          ? P["name"]
          : never
  ]?:
    | undefined
    | ([
        | (TDescriptor["token"] extends keyof TTheme
            ? keyof TTheme[TDescriptor["token"]]
            : never)
        | (TDescriptor["values"] extends ReadonlyArray<infer V> ? V : never),
      ] extends [never]
        ? string | number
        : | (TDescriptor["token"] extends keyof TTheme
              ? keyof TTheme[TDescriptor["token"]]
              : never)
          | (TDescriptor["values"] extends ReadonlyArray<infer V> ? V : never));
};

type PrefixedProperties<TProps, TPrefixes extends string | undefined> = {
  [K in keyof TProps]: TProps[K];
} & {
  [K in keyof TProps as `${TPrefixes}:${string & K}`]: TProps[K];
};

// Pull the breakpoint names out of the theme, same logic as your `Breakpoints` alias
type BreakpointsFromTheme<TTheme extends GenericTheme> =
  keyof TTheme["breakpoints"] extends string
    ? keyof TTheme["breakpoints"]
    : undefined;

export type ResponsiveProps<
  TTheme extends GenericTheme,
  TProps,
> = PrefixedProperties<TProps, BreakpointsFromTheme<TTheme>>;

// Convert a union type to an intersection type
// (copied from https://github.com/sindresorhus/type-fest/blob/main/source/union-to-intersection.d.ts)
export type UnionToIntersection<Union> = (
  Union extends unknown ? (distributedUnion: Union) => void : never
) extends (mergedIntersection: infer Intersection) => void
  ? Intersection & Union
  : never;

// Flattens the resulting intersection so hover tooltips look like a
// plain object instead of `A & B & C & ...`
// (copied from https://github.com/sindresorhus/type-fest/blob/main/source/simplify.d.ts)
export type Simplify<T> = { [KeyType in keyof T]: T[KeyType] } & {};

export type DistributedSimplify<T> = T extends unknown ? Simplify<T> : never;

// Create a union of all keys from a given type, even those exclusive to specific union members
// (copied from https://github.com/sindresorhus/type-fest/blob/main/source/keys-of-union.d.ts)
type KeysOfUnion<ObjectType> = keyof UnionToIntersection<
  ObjectType extends unknown ? Record<keyof ObjectType, never> : never
>;

type DistributedOmit<
  ObjectType,
  KeyType extends KeysOfUnion<ObjectType>,
> = ObjectType extends unknown ? Omit<ObjectType, KeyType> : never;

export type PropsFromDescriptors<
  TTheme extends GenericTheme,
  TDescriptors extends Record<string, Descriptor<TTheme>>,
  TOptions extends { shortcuts?: boolean | keyof TDescriptors } = {
    shortcuts: false;
  },
> = UnionToIntersection<
  {
    [K in keyof TDescriptors]:
      | PropsFromDescriptor<TTheme, TDescriptors[K]>
      | (TOptions["shortcuts"] extends true
          ? PropsFromDescriptor<TTheme, TDescriptors[K], { shortcuts: true }>
          : K extends NonNullable<TOptions["shortcuts"]>
            ? PropsFromDescriptor<TTheme, TDescriptors[K], { shortcuts: true }>
            : never);
  }[keyof TDescriptors]
>;

type KeysFromDescriptors<
  TTheme extends GenericTheme,
  TDescriptors extends Record<string, Descriptor<TTheme>>,
  TOptions extends { shortcuts?: keyof TDescriptors } = {},
> = {
  [K in keyof TDescriptors]:
    | keyof PropsFromDescriptor<TTheme, TDescriptors[K], { shortcuts: false }>
    | (K extends (TOptions extends { shortcuts: infer S } ? S : never)
        ? keyof PropsFromDescriptor<
            TTheme,
            TDescriptors[K],
            { shortcuts: true }
          >
        : never);
}[keyof TDescriptors];

// Expands e.g. "flexDirection" into "flexDirection" | "sm:flexDirection" | "md:flexDirection" | ...
type WithResponsiveKeys<
  TTheme extends GenericTheme,
  TKey extends string | number | symbol,
> =
  | TKey
  | (BreakpointsFromTheme<TTheme> extends string
      ? `${BreakpointsFromTheme<TTheme>}:${string & TKey}`
      : never);

export type OmitProps<
  TTheme extends GenericTheme,
  TProps,
  TDescriptors extends Record<string, Descriptor<TTheme>>,
  TOptions extends { shortcuts?: keyof TDescriptors } = {},
> = DistributedOmit<
  TProps,
  Extract<
    KeysOfUnion<TProps>,
    WithResponsiveKeys<
      TTheme,
      KeysFromDescriptors<TTheme, TDescriptors, TOptions>
    >
  >
>;

type DefaultValueOf<TParam> = TParam extends { defaultValue: infer D }
  ? D
  : undefined;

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

export type ArgsFromDescriptors<
  TTheme extends GenericTheme,
  TDescriptors extends Record<string, Descriptor<TTheme>>,
  TShortcuts extends keyof TDescriptors,
  TParameters extends Partial<
    Record<keyof TDescriptors, { defaultValue: unknown }>
  >,
> = Simplify<
  UnionToIntersection<
    {
      [K in keyof TDescriptors]: Record<
        PropertyKeysFromDescriptor<
          TTheme,
          TDescriptors[K],
          K extends TShortcuts ? true : false
        >,
        DefaultValueOf<TParameters[K]>
      >;
    }[keyof TDescriptors]
  >
>;
