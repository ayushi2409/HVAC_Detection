export function formatToTimeString(value: string): string {
  const numericValue = value.replace(/[^0-9]/g, "");

  if (numericValue.length <= 2) {
    return numericValue;
  }
  if (numericValue.length <= 4) {
    return `${numericValue.slice(0, 2)}:${numericValue.slice(2)}`;
  }

  return numericValue.slice(0, 4);
}
