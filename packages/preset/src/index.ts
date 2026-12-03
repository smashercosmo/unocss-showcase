import type { Descriptor, GenericTheme } from "@unocss-box-component/types";

import {
  extractor,
  type Options as ExtractorOptions,
} from "@unocss-box-component/extractor";
import {
  createClassNameScheme,
  createStyleProperties,
  toUtility,
  utilityPattern,
} from "@unocss-box-component/utils";
import { type DynamicRule, type Preset, type Variant } from "@unocss/core";
import { variantAttributify } from "@unocss/preset-attributify";
import { variantBreakpoints } from "@unocss/preset-mini/variants";
import * as os from "node:os";

import { generateSelector } from "./generateSelector.ts";

export type Options<Theme extends GenericTheme = GenericTheme> = Pick<
  ExtractorOptions,
  "components"
> & {
  descriptors: Record<string, Descriptor<Theme>>;
  safelist?: Descriptor<Theme>[];
};

export function presetBoxComponent<Theme extends GenericTheme = GenericTheme>(
  options: Options<Theme>,
): Preset<Theme> {
  const { components, safelist = [], descriptors } = options || {};

  if (!descriptors) {
    throw new Error(
      [
        "Descriptors object has not been provided.",
        "Either provide your own descriptors object or use the default one from the @unocss-box-component/defaults package.",
      ].join(os.EOL),
    );
  }

  const classNameScheme = createClassNameScheme({ descriptors });

  return {
    name: "@unocss-box-component/preset",
    enforce: "post",
    variants: [variantAttributify(), variantBreakpoints()] as unknown as Array<
      Variant<Theme>
    >,
    extractors: [extractor({ components, classNameScheme })],
    // One rule per property, matching its name and shortcut:
    // `^(?:gridTemplateColumns|columns)__(.*)$`.
    rules: createStyleProperties(descriptors)
      .all()
      .map((property): DynamicRule<Theme> => [
        utilityPattern(property.propNames),
        ([, value = ""]) => property.declarations(value),
      ]),
    safelist: createStyleProperties(safelist)
      .all()
      .map(
        (property) =>
          ({ theme }: { theme: Theme }) =>
            property
              .values(theme)
              .map((value) => toUtility(property.name, value)),
      ),
    postprocess(utilities) {
      utilities.selector = generateSelector({
        selector: utilities.selector,
        classNameScheme,
      });
    },
  };
}
