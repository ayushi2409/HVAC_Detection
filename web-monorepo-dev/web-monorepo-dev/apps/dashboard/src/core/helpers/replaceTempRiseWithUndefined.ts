export function replaceTempRiseWithUndefined(
  tempRise:
    | { value1?: string | undefined; value2?: string | undefined }
    | undefined,
) {
  if (!tempRise) {
    return undefined;
  }

  if (!tempRise?.value1 && !tempRise?.value2) {
    return undefined;
  }

  return {
    value1: tempRise.value1,
    value2: tempRise.value2,
  };
}
