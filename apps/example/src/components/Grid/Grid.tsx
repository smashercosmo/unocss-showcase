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
  { shortcuts: "flexDirection" }
> &
  ResponsiveProps<Theme, Display> & {
    /** `display: inline-grid`. Wins over `display`. */
    inline?: boolean;
  };

export function Grid({ inline, display, ...rest }: DistributedSimplify<Props>) {
  warnIfOverridden("Grid", { inline }, { display });

  return (
    <Box display={inline ? "inline-grid" : (display ?? "grid")} {...rest} />
  );
}
