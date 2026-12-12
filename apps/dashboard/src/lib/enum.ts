/** Parse a DOM select string into a known string-enum member without unsafe casts. */
export function parseStringEnum<T extends string>(
  enumObject: Record<string, T>,
  value: string,
): T | undefined {
  const allowed = Object.values<T>(enumObject);
  return allowed.find((member) => member === value);
}
