/**
 * Warns, in development only, when a flag is set together with the style prop
 * it replaces: the flag wins, so the prop is ignored. Pass each one as a
 * single-key object, so the warning can name it:
 *
 * ```ts
 * warnIfOverridden("Stack", { inline }, { display });
 * ```
 *
 * Breakpoint versions of the prop (`md:display`) are not checked: they apply
 * from their breakpoint on, on top of the flag.
 */
export function warnIfOverridden(
  component: string,
  flag: Readonly<Record<string, boolean | undefined>>,
  prop: Readonly<Record<string, unknown>>,
): void {
  if (!import.meta.env.DEV) return;

  const [flagName, isSet] = Object.entries(flag)[0] ?? [];
  const [propName, value] = Object.entries(prop)[0] ?? [];
  if (!isSet || value === undefined) return;

  console.warn(
    `${component}: \`${flagName}\` and \`${propName}=${JSON.stringify(value)}\` are both set. ` +
      `\`${flagName}\` wins, so \`${propName}\` is ignored.`,
  );
}
