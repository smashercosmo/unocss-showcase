import type { RuleContext } from "@unocss/core";

import { describe, expect, it } from "vitest";

import { generateRulesFromDescriptors } from "./generateRulesFromDescriptors.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const context = {} as RuleContext<any>;

describe("generateRulesFromDescriptors", () => {
  it("should generate simple rule", () => {
    const property = "flex";
    const descriptors = {
      someDescriptor: {
        properties: [property],
      },
    };
    const result = generateRulesFromDescriptors(descriptors).map(
      ([regex, matcher]) => matcher(`${property}__none`.match(regex)!, context),
    );
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "flex": "none",
        },
      ]
    `);
  });

  it("should generate rule for multiple properties", () => {
    const property1 = "alignSelf";
    const property2 = "justifySelf";
    const descriptors = {
      someDescriptor: {
        properties: [property1, property2],
      },
    };
    const result = generateRulesFromDescriptors(descriptors).map(
      ([regex, matcher], index) =>
        matcher(
          `${descriptors.someDescriptor.properties[index]}__center`.match(
            regex,
          )!,
          context,
        ),
    );
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "align-self": "center",
        },
        {
          "justify-self": "center",
        },
      ]
    `);
  });

  it("should generate rule for multiple properties defined as strings or objects", () => {
    const property1 = "alignSelf";
    const property2 = "justifySelf";
    const descriptors = {
      someDescriptor: {
        properties: [property1, { name: property2 }],
      },
    };
    const result = generateRulesFromDescriptors(descriptors).map(
      ([regex, matcher], index) => {
        const property =
          typeof descriptors.someDescriptor.properties[index] === "object"
            ? descriptors.someDescriptor.properties[index]?.name
            : descriptors.someDescriptor.properties[index];
        return matcher(`${property}__center`.match(regex)!, context);
      },
    );
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "align-self": "center",
        },
        {
          "justify-self": "center",
        },
      ]
    `);
  });

  it("should generate rule for both property name and shortcut", () => {
    const property = "alignItems";
    const shortcut = "align";
    const descriptors = {
      someDescriptor: {
        properties: [{ name: property, shortcut }],
      },
    };
    const result1 = generateRulesFromDescriptors(descriptors).map(
      ([regex, matcher]) =>
        matcher(`${property}__center`.match(regex)!, context),
    );
    const result2 = generateRulesFromDescriptors(descriptors).map(
      ([regex, matcher]) =>
        matcher(`${shortcut}__center`.match(regex)!, context),
    );
    expect(result1).toMatchInlineSnapshot(`
      [
        {
          "align-items": "center",
        },
      ]
    `);
    expect(result2).toMatchInlineSnapshot(`
      [
        {
          "align-items": "center",
        },
      ]
    `);
  });

  it("should convert unitless numbers to pixels if isUnitlessNumberAShortcutForPixelValue option is true", () => {
    const property = "top";
    const descriptors = {
      someDescriptor: {
        properties: [property],
        isUnitlessNumberAShortcutForPixelValue: true,
      },
    };
    const result = generateRulesFromDescriptors(descriptors).map(
      ([regex, matcher]) => matcher(`${property}__1`.match(regex)!, context),
    );
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "top": "1px",
        },
      ]
    `);
  });

  it("should generate token-values if token option is provided", () => {
    const property = "color";
    const descriptors = {
      someDescriptor: {
        properties: [property],
        token: "color" as const,
      },
    };
    const result = generateRulesFromDescriptors(descriptors).map(
      ([regex, matcher]) =>
        matcher(`${property}__success-main`.match(regex)!, context),
    );
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "color": "var(--color__success-main)",
        },
      ]
    `);
  });

  it("should generate token-values but not for explicitly provided values", () => {
    const property = "color";
    const descriptors = {
      someDescriptor: {
        properties: [property],
        token: "color" as const,
        values: ["currentColor"],
      },
    };
    const result = generateRulesFromDescriptors(descriptors).map(
      ([regex, matcher]) =>
        matcher(`${property}__currentColor`.match(regex)!, context),
    );
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "color": "currentColor",
        },
      ]
    `);
  });

  it("should generate rule with fallback if fallback option is provided", () => {
    const property = "overflowBlock";
    const descriptors = {
      someDescriptor: {
        properties: [{ name: property, fallback: "overflowY" }],
      },
    };
    const result = generateRulesFromDescriptors(descriptors).map(
      ([regex, matcher]) =>
        matcher(`${property}__hidden`.match(regex)!, context),
    );
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "overflow-block": "hidden",
          "overflow-y": "hidden",
        },
      ]
    `);
  });
});
