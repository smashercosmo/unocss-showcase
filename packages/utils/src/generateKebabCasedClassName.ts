import { camelCaseToKebabCase } from "./camelCaseToKebabCase.js";

export function generateKebabCasedClassName({
  selector,
  propertyShortcutToNameMap,
}: {
  selector: string;
  propertyShortcutToNameMap: Record<string, string>;
}) {
  const [nameOrShortcut = "", ...rest] = selector.substring(1).split("__");
  const property = propertyShortcutToNameMap[nameOrShortcut] ?? nameOrShortcut;

  return [`${camelCaseToKebabCase(property)}`]
    .concat(rest)
    .join("__")
    .replace(/\\(.)/g, "$1")
    .replace(/\s*(,)\s*/g, "$1")
    .replace(/\s*(\/)\s*/g, "$1")
    .replace(/\s+/g, "-");
}
