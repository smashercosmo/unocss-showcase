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
  (
    | ({ inline?: boolean } & Impossible<Display>)
    | ({ inline?: never } & ResponsiveProps<Theme, Display>)
  );

export function Grid({ inline, display, ...rest }: DistributedSimplify<Props>) {
  return (
    <Box display={inline ? "inline-grid" : (display ?? "grid")} {...rest} />
  );
}
