export function replaceNullWithUndefined<T extends Record<string, unknown>>(
  obj: T,
): T | undefined {
  // @ts-expect-error - need to investigate these types further
  if (obj === null || obj === "") return undefined;

  if (typeof obj !== "object" || obj === undefined) return obj;

  if (Array.isArray(obj)) {
    return obj.map((item) => replaceNullWithUndefined(item)) as unknown as T;
  }

  return Object.entries(obj).reduce((acc, [key, value]) => {
    // @ts-expect-error - need to investigate these types further
    acc[key] = replaceNullWithUndefined(value as T);

    return acc;
  }, {} as T);
}
