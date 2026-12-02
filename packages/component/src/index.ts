import type {
  Descriptor,
  DistributedSimplify,
  GenericTheme,
  PropsFromDescriptors,
  ResponsiveProps,
} from "@unocss-box-component/types";

import {
  generateKebabCasedClassName,
  generatePropertyShortcutToNameMapFromDescriptors,
} from "@unocss-box-component/utils";
import {
  cloneElement,
  createElement,
  type CSSProperties,
  type PropsWithChildren,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";

type Props = {
  asChild?: false;
  ref?: RefObject<HTMLDivElement | null>;
  children?: ReactNode;
};

type AsChildProps<
  TChildrenRef extends RefObject<HTMLElement | null> =
    RefObject<HTMLDivElement | null>,
> = {
  asChild: true;
  children: ReactElement<{
    className?: string;
    ref?: TChildrenRef;
    style?: CSSProperties;
    children?: ReactNode;
  }>;
};

export type PolymorphicProps<
  OwnProps extends object,
  TChildrenRef extends RefObject<HTMLElement | null> =
    RefObject<HTMLDivElement | null>,
> = (Props | AsChildProps<TChildrenRef>) & OwnProps;

function toTypedEntries<K extends string, V>(
  obj?: Partial<Record<K, V>>,
): Array<[K, V]> {
  if (!obj) return [];
  return Object.entries(obj) as Array<[K, V]>;
}

function findDescriptorByPropertyName<Theme extends GenericTheme>({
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

function getPropertyValueFromDescriptor<Theme extends GenericTheme>({
  descriptor,
  value,
}: {
  descriptor: Descriptor<Theme>;
  value: string | number;
}) {
  const { token, values, isUnitlessNumberAShortcutForPixelValue } = descriptor;
  const isExplicitlyDefinedValue = values?.map(String).includes(String(value));
  return token || isExplicitlyDefinedValue
    ? String(value)
    : isUnitlessNumberAShortcutForPixelValue
      ? String(parseFloat(String(value)))
      : String(value);
}

function buildStylesAndFilterProps<
  TTheme extends GenericTheme,
  TProps extends PropsWithChildren<
    { ref?: RefObject<HTMLDivElement | null> | undefined } & Record<
      string,
      unknown
    >
  >,
>({
  props,
  theme,
  propertyShortcutToNameMap,
  descriptors,
}: {
  props: TProps;
  theme: TTheme;
  propertyShortcutToNameMap: Record<string, string>;
  descriptors: Record<string, Descriptor<TTheme>>;
}) {
  const classNames: string[] = [];
  const restProps: Record<string, unknown> = {};
  const breakpointKeysSet = new Set<unknown>(
    Object.keys(theme.breakpoints ?? {}),
  );

  for (const [key, value] of toTypedEntries(props)) {
    if (value === undefined) continue;
    if (typeof value !== "string" && typeof value !== "number") {
      restProps[key] = value;
      continue;
    }

    // Responsive prefix e.g. "md:padding"
    const isResponsive = key.includes(":");

    if (isResponsive) {
      const [breakpoint, prop] = key.split(":");
      if (!breakpoint || !prop) continue;
      const descriptor = findDescriptorByPropertyName({
        propertyName: prop,
        descriptors,
      });
      if (!descriptor) continue;
      if (!breakpointKeysSet.has(breakpoint)) continue;
      classNames.push(
        generateKebabCasedClassName({
          propertyShortcutToNameMap,
          selector: `.${breakpoint}:${propertyShortcutToNameMap[prop] ?? prop}__${getPropertyValueFromDescriptor(
            {
              descriptor,
              value,
            },
          )}`,
        }),
      );
    } else {
      const descriptor = findDescriptorByPropertyName({
        propertyName: key,
        descriptors,
      });
      if (descriptor) {
        classNames.push(
          generateKebabCasedClassName({
            propertyShortcutToNameMap,
            selector: `.${propertyShortcutToNameMap[key] ?? key}__${getPropertyValueFromDescriptor(
              {
                descriptor,
                value,
              },
            )}`,
          }),
        );
      } else {
        restProps[key] = value;
      }
    }
  }

  return {
    classNames: classNames.join(" "),
    restProps: restProps as unknown as PolymorphicProps<object>,
  };
}

export function createBoxComponent<
  TTheme extends GenericTheme,
  TDescriptors extends Record<string, Descriptor<TTheme>>,
>({ theme, descriptors }: { descriptors: TDescriptors; theme: TTheme }) {
  const propertyShortcutToNameMap =
    generatePropertyShortcutToNameMapFromDescriptors(descriptors);

  return function Box(
    props: DistributedSimplify<
      PolymorphicProps<
        ResponsiveProps<
          TTheme,
          PropsFromDescriptors<TTheme, typeof descriptors, { shortcuts: true }>
        >
      >
    >,
  ) {
    const { classNames, restProps } = buildStylesAndFilterProps({
      props,
      theme,
      descriptors,
      propertyShortcutToNameMap,
    });

    if (restProps.asChild) {
      const { children, asChild, ...rest } = restProps;
      return cloneElement(children, {
        ...rest,
        ...children.props,
        className: [children.props.className, classNames]
          .filter(Boolean)
          .join(" "),
      });
    }

    const { children, ...rest } = restProps;

    return createElement("div", { ...rest, className: classNames }, children);
  };
}
