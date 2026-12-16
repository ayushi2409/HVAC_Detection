export function createOptionsFromEnum(enumObj: unknown) {
  const enumObjParsed = enumObj as Record<string, string | number>;

  return Object.entries(enumObjParsed)
    .map(([key, value]) => ({
      label: key,
      value,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}
