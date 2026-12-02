import { camelCaseToKebabCase } from "./camelCaseToKebabCase.js";

export function generateKebabCasedClassName({
  selector,
  propertyShortcutToNameMap,
}: {
  selector: string;
  propertyShortcutToNameMap: Record<string, string>;
}) {
  const [prefixedNameOrShortcut = "", ...rest] = selector
    .substring(1)
    .replace(/\\(.)/g, "$1")
    .split("__");
  const variantsLength = prefixedNameOrShortcut.lastIndexOf(":") + 1;
  const variants = prefixedNameOrShortcut.slice(0, variantsLength);
  const nameOrShortcut = prefixedNameOrShortcut.slice(variantsLength);
  const property = propertyShortcutToNameMap[nameOrShortcut] ?? nameOrShortcut;

  return [`${variants}${camelCaseToKebabCase(property)}`]
    .concat(rest)
    .join("__")
    .replace(/\s*(,)\s*/g, "$1")
    .replace(/\s*(\/)\s*/g, "$1")
    .replace(/\s+/g, "_");
}
