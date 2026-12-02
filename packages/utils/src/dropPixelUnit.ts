export function dropPixelUnit(value: string): string {
  return value.replace(/^(-?\d+)px$/, "$1");
}
