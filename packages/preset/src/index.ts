import type { Descriptor, GenericTheme } from "@unocss-box-component/types";

import {
  extractor,
  type Options as AttributifyOptions,
} from "@unocss-box-component/extractor";
import {
  generateKebabCasedClassName,
  generatePropertyShortcutToNameMapFromDescriptors,
} from "@unocss-box-component/utils";
import { toEscapedSelector } from "@unocss/core";
import { type Variant, type Preset } from "@unocss/core";
import { variantAttributify } from "@unocss/preset-attributify";
import { variantBreakpoints } from "@unocss/preset-mini/variants";
import * as os from "node:os";

import { generateRulesFromDescriptors } from "./generateRulesFromDescriptors.ts";
import { generateSafeListFromDescriptors } from "./generateSafeListFromDescriptors.ts";

export type Options<Theme extends GenericTheme = GenericTheme> =
  AttributifyOptions & {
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

  const propertyShortcutToNameMap =
    generatePropertyShortcutToNameMapFromDescriptors(descriptors);

  return {
    name: "@unocss-box-component/preset",
    enforce: "post",
    variants: [variantAttributify(), variantBreakpoints()] as unknown as Array<
      Variant<Theme>
    >,
    extractors: [extractor({ components })],
    rules: generateRulesFromDescriptors(descriptors),
    safelist: generateSafeListFromDescriptors({
      descriptors: safelist,
    }),
    postprocess(utilities) {
      utilities.selector = toEscapedSelector(
        generateKebabCasedClassName({
          selector: utilities.selector,
          propertyShortcutToNameMap,
        }),
      );
    },
  };
}
