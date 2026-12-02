import type { Extractor } from "@unocss/core";

const SPACES = String.raw`\s*`;
const COMPONENT_NAME = `[a-zA-Z][a-zA-Z]*`;
const ATTRIBUTE_NAME = `[a-zA-Z][-a-zA-Z:]*`;
const DOUBLE_QUOTE_ATTRIBUTE_VALUE = `"[^"]*?"`;
const SINGLE_QUOTE_ATTRIBUTE_VALUE = `'[^']*?'`;
const EXPRESSION_ATTRIBUTE_VALUE = `{${SPACES}.*?${SPACES}}`;
const ATTRIBUTE_VALUE = `
  (?:
      ${DOUBLE_QUOTE_ATTRIBUTE_VALUE} |
      ${SINGLE_QUOTE_ATTRIBUTE_VALUE} |
      ${EXPRESSION_ATTRIBUTE_VALUE}
  )
`;

const ELEMENT_RE = new RegExp(
  String.raw`
  <
    (?<name>${COMPONENT_NAME})
    (?<attributes>
      (?:
        (\s+${ATTRIBUTE_NAME}${SPACES}=${SPACES}${ATTRIBUTE_VALUE}) |
        (\s+${ATTRIBUTE_NAME}${SPACES}[^=])
      )+
    )
    \s*
  \/?>
`.replaceAll(/\s+/g, ""),
  "g",
);

const ATTRIBUTE_RE = new RegExp(
  String.raw`
    (?<name>${ATTRIBUTE_NAME})
    ${SPACES}=${SPACES}
    (?<value>${ATTRIBUTE_VALUE})
`.replaceAll(/\s+/g, ""),
  "g",
);

const STRING_RE = /(["'`])(?<value>.*?)\1/g;

const NUMBER_RE = /(?<value>\b\d+(\.\d+)?\b)/g;

export function kebabCaseToCamelCase(str: string): string {
  return str.replace(/-([a-z0-9])/g, (_, char) => char.toUpperCase());
}

const HTML_ENTITIES: Record<string, string> = { quot: '"', amp: "&" };

/**
 * Reverses what `generateKebabCasedClassName` and `outerHTML` did to a value:
 * `&quot;side-bar_main&quot;` → `"side-bar main"`.
 *
 * Whitespace is always collapsed into a single `_`, so only single underscores
 * are decoded: `var(--sidebar__width)` stays as it is.
 */
function decodeClassNameValue(value: string): string {
  return value
    .replace(/&(quot|amp);/g, (_, entity: string) => HTML_ENTITIES[entity]!)
    .replace(/(?<!_)_(?!_)/g, " ");
}

export type Options = {
  components?: string[] | undefined;
};

export function extract({ code, components }: { code: string } & Options) {
  const results = new Set<string>();
  let elementMatch: RegExpExecArray | null = null;
  while ((elementMatch = ELEMENT_RE.exec(code)) !== null) {
    let attributeMatch: RegExpExecArray | null = null;
    const { name: component = "", attributes = "" } = elementMatch.groups ?? {};

    if (
      components &&
      !components.includes(component) &&
      !new RegExp(
        `data-component=(["'\`])\\s*(${components.join("|")})\\s*\\1`,
      ).test(attributes)
    )
      continue;

    while ((attributeMatch = ATTRIBUTE_RE.exec(attributes)) !== null) {
      const { name = "" } = attributeMatch.groups ?? {};
      let { value = "" } = attributeMatch.groups ?? {};
      const isExpression = value.startsWith("{");
      value = value.slice(1, -1).trim();

      if (name === "data-component") {
        continue;
      }

      // Class names rendered by Box (runtime mode, e.g. Storybook):
      // `md:grid-template-columns__200px_1fr` → `md:gridTemplateColumns__200px 1fr`
      if (name === "class") {
        for (const className of value.trim().split(/\s+/)) {
          // Split at the first `__` only: values may contain `__` themselves.
          const separatorIndex = className.indexOf("__");
          if (separatorIndex <= 0) continue;
          const propName = className.slice(0, separatorIndex);
          const propValue = decodeClassNameValue(
            className.slice(separatorIndex + 2),
          );
          if (!propValue) continue;
          results.add(`${kebabCaseToCamelCase(propName)}__${propValue}`);
        }
        continue;
      }

      if (!isExpression) {
        results.add(`${name}__${value}`);
        continue;
      }

      let stringMatch: RegExpExecArray | null;
      let numberMatch: RegExpExecArray | null;

      // Get all strings from the expression
      while ((stringMatch = STRING_RE.exec(value)) !== null) {
        results.add(`${name}__${stringMatch.groups?.["value"]}`);
      }

      // Remove all strings from the expression to avoid
      // picking numbers inside them
      value = value.replace(STRING_RE, " ");

      // Get all standalone numbers from the expression
      while ((numberMatch = NUMBER_RE.exec(value)) !== null) {
        results.add(`${name}__${numberMatch.groups?.["value"]?.trim()}`);
      }
    }
  }
  return Array.from(results);
}

/* istanbul ignore start */
export function extractor({ components }: Options = {}): Extractor {
  return {
    name: "extractor",
    extract({ code }) {
      return extract({ code, components });
    },
  };
}
/* istanbul ignore stop */
