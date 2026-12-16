import { useEffect, useState } from "react";

/**
 * Returns `value`, delayed by `delayMs` after it stops changing — used to
 * turn keystroke-driven search input into a remote-search query term
 * without firing a request per keystroke (SC-008: results within 2s of the
 * user pausing typing).
 */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delayMs);

    return () => clearTimeout(timeout);
  }, [value, delayMs]);

  return debounced;
}
