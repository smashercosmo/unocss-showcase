import type { Extractor } from "@unocss/core";

import { toUtility, type ClassNameScheme } from "@unocss-box-component/utils";

const SPACES = String.raw`\s*`;
const COMPONENT_NAME = `[a-zA-Z][a-zA-Z]*`;
// As in JSX: may not start with a digit, but may contain digits, `_` and `$`
// (`xl2:padding`, `data-test1`). An attribute this doesn't match makes the
// whole element unmatched, so it must not be stricter than JSX.
const ATTRIBUTE_NAME = `[a-zA-Z_$][-a-zA-Z0-9_$:]*`;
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

const HTML_ENTITIES: Record<string, string> = { quot: '"', amp: "&" };

/** Reverses what `outerHTML` did to an attribute value: `&quot;` → `"`. */
function decodeHtmlEntities(value: string): string {
  return value.replace(
    /&(quot|amp);/g,
    (_, entity: string) => HTML_ENTITIES[entity]!,
  );
}

export type Options = {
  /**
   * The JSX tags whose attributes are read as style props. Without it, the
   * attributes of every element are read.
   */
  components?: string[] | undefined;
  /**
   * Reads the class names Box rendered, on every element (runtime mode).
   * Without it, `class` attributes are ignored.
   */
  classNameScheme?: Pick<ClassNameScheme, "fromClassName"> | undefined;
};

export function extract({
  code,
  components,
  classNameScheme,
}: { code: string } & Options) {
  const results = new Set<string>();
  let elementMatch: RegExpExecArray | null = null;
  while ((elementMatch = ELEMENT_RE.exec(code)) !== null) {
    let attributeMatch: RegExpExecArray | null = null;
    const { name: component = "", attributes = "" } = elementMatch.groups ?? {};

    const isComponent = !components || components.includes(component);

    while ((attributeMatch = ATTRIBUTE_RE.exec(attributes)) !== null) {
      const { name = "" } = attributeMatch.groups ?? {};
      let { value = "" } = attributeMatch.groups ?? {};
      const isExpression = value.startsWith("{");
      value = value.slice(1, -1).trim();

      // Class names rendered by Box (runtime mode, e.g. Storybook), on any
      // element: `md:grid-template-columns__200px_1fr` →
      // `md:gridTemplateColumns__200px 1fr`. The scheme skips other classes.
      if (name === "class") {
        if (!classNameScheme) continue;
        for (const className of decodeHtmlEntities(value).split(/\s+/)) {
          const utility = classNameScheme.fromClassName(className);
          if (utility) results.add(utility);
        }
        continue;
      }

      // Every attribute of a component is a candidate style prop: the rules
      // only match those that are.
      if (!isComponent) continue;

      if (!isExpression) {
        results.add(toUtility(name, value));
        continue;
      }

      let stringMatch: RegExpExecArray | null;
      let numberMatch: RegExpExecArray | null;

      // Get all strings from the expression
      while ((stringMatch = STRING_RE.exec(value)) !== null) {
        results.add(toUtility(name, stringMatch.groups?.["value"] ?? ""));
      }

      // Remove all strings from the expression to avoid
      // picking numbers inside them
      value = value.replace(STRING_RE, " ");

      // Get all standalone numbers from the expression
      while ((numberMatch = NUMBER_RE.exec(value)) !== null) {
        results.add(
          toUtility(name, numberMatch.groups?.["value"]?.trim() ?? ""),
        );
      }
    }
  }
  return Array.from(results);
}

/* istanbul ignore start */
export function extractor(options: Options = {}): Extractor {
  return {
    name: "extractor",
    extract({ code }) {
      return extract({ code, ...options });
    },
  };
}
/* istanbul ignore stop */
