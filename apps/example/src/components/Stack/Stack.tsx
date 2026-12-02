import type {
  DistributedSimplify,
  OmitProps,
  PropsFromDescriptor,
  ResponsiveProps,
} from "@unocss-box-component/types";
import type { ComponentProps } from "react";

import type { descriptors } from "#src/descriptors";
import type { theme } from "#src/tokens";
import type { Impossible } from "#src/types";

import { Box } from "#components/Box";

type BoxProps = ComponentProps<typeof Box>;
type Theme = typeof theme;
type Display = PropsFromDescriptor<Theme, typeof descriptors.display>;
type FlexWrap = PropsFromDescriptor<Theme, typeof descriptors.flexWrap>;
type FlexDirectionShortcut = PropsFromDescriptor<
  Theme,
  typeof descriptors.flexDirection,
  { shortcuts: true }
>;

type Props = OmitProps<
  Theme,
  BoxProps,
  Pick<
    typeof descriptors,
    | "display"
    | "grid"
    | "flexDirection"
    | "flexWrap"
    | "alignItems"
    | "justifyContent"
  >,
  { shortcuts: "flexDirection" | "grid" }
> &
  (
    | ({ inline?: boolean } & Impossible<Display>)
    | ({ inline?: never } & ResponsiveProps<Theme, Display>)
  ) &
  (
    | ({ row?: boolean } & Impossible<FlexDirectionShortcut>)
    | ({ row?: never } & ResponsiveProps<Theme, FlexDirectionShortcut>)
  ) &
  (
    | ({ wrap?: boolean } & Impossible<FlexWrap>)
    | ({ wrap?: never } & ResponsiveProps<Theme, FlexWrap>)
  );

export function Stack({
  inline,
  display,
  row,
  wrap,
  flexWrap,
  direction,
  ...rest
}: DistributedSimplify<Props>) {
  return (
    <Box
      display={inline ? "inline-flex" : (display ?? "flex")}
      direction={row ? "row" : (direction ?? "column")}
      flexWrap={wrap ? "wrap" : flexWrap}
      {...rest}
    />
  );
}
