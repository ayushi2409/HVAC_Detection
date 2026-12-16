export function deepMerge<TTarget, TSources = TTarget>(
  target: TTarget,
  ...sources: TSources[]
) {
  if (target === null || typeof target !== "object") {
    return target; // Return non-object targets directly
  }

  for (const source of sources) {
    if (source === null || typeof source !== "object") {
      continue; // Skip non-object sources
    }

    for (const key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        if (
          Object.prototype.hasOwnProperty.call(target, key) &&
          // @ts-expect-error - need to investigate these types further
          typeof target[key] === "object" &&
          // @ts-expect-error - need to investigate these types further
          target[key] !== null &&
          typeof source[key] === "object" &&
          source[key] !== null &&
          // @ts-expect-error - need to investigate these types further
          !Array.isArray(target[key]) &&
          !Array.isArray(source[key])
        ) {
          // Both are objects (not arrays), recurse
          // @ts-expect-error - need to investigate these types further
          target[key] = deepMerge(target[key], source[key]);
          // @ts-expect-error - need to investigate these types further
        } else if (Array.isArray(target[key]) && Array.isArray(source[key])) {
          // Both are arrays, concatenate them
          // @ts-expect-error - need to investigate these types further
          target[key] = target[key].concat(source[key]);
        } else {
          // Otherwise, directly assign/overwrite
          // @ts-expect-error - need to investigate these types further
          target[key] = source[key];
        }
      }
    }
  }

  return target;
}
