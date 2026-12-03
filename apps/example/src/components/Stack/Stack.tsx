import type {
  DistributedSimplify,
  OmitProps,
  PropsFromDescriptor,
  ResponsiveProps,
} from "@unocss-box-component/types";
import type { ComponentProps } from "react";

import type { descriptors } from "#src/descriptors";
import type { theme } from "#src/tokens";

import { Box } from "#components/Box";
import { warnIfOverridden } from "#src/warnIfOverridden";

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
  ResponsiveProps<Theme, Display & FlexDirectionShortcut & FlexWrap> & {
    /** `display: inline-flex`. Wins over `display`. */
    inline?: boolean;
    /** `flex-direction: row`. Wins over `direction`. */
    row?: boolean;
    /** `flex-wrap: wrap`. Wins over `flexWrap`. */
    wrap?: boolean;
  };

export function Stack({
  inline,
  display,
  row,
  wrap,
  flexWrap,
  direction,
  ...rest
}: DistributedSimplify<Props>) {
  warnIfOverridden("Stack", { inline }, { display });
  warnIfOverridden("Stack", { row }, { direction });
  warnIfOverridden("Stack", { wrap }, { flexWrap });

  return (
    <Box
      display={inline ? "inline-flex" : (display ?? "flex")}
      direction={row ? "row" : (direction ?? "column")}
      flexWrap={wrap ? "wrap" : flexWrap}
      {...rest}
    />
  );
}
