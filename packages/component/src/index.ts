import type {
  Descriptor,
  DistributedSimplify,
  GenericTheme,
  PropsFromDescriptors,
  ResponsiveProps,
} from "@unocss-box-component/types";

import { createClassNameScheme } from "@unocss-box-component/utils";
import {
  cloneElement,
  createElement,
  type CSSProperties,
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

export function createBoxComponent<
  TTheme extends GenericTheme,
  TDescriptors extends Record<string, Descriptor<TTheme>>,
>({ theme, descriptors }: { descriptors: TDescriptors; theme: TTheme }) {
  const classNameScheme = createClassNameScheme({
    descriptors,
    breakpoints: Object.keys(theme.breakpoints ?? {}),
  });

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
    const { className, rest: passThroughProps } =
      classNameScheme.fromProps(props);
    const restProps = passThroughProps as unknown as PolymorphicProps<object>;

    // `asChild` is taken out in both branches: `asChild={false}` must not
    // reach the DOM either.
    const { asChild, children, ...rest } = restProps;

    if (asChild) {
      return cloneElement(children, {
        ...rest,
        ...children.props,
        className: [children.props.className, className]
          .filter(Boolean)
          .join(" "),
      });
    }

    return createElement("div", { ...rest, className }, children);
  };
}
