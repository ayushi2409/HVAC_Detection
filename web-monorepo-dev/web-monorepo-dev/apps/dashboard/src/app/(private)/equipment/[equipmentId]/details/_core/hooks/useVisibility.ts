import { useEffect, useState } from "react";

export function useSeriesVisibility(
  storageKey: string,
  defaultVisibleValues: string[],
) {
  const [visibility, setVisibility] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem(storageKey);

      if (saved) {
        setVisibility(JSON.parse(saved));
      } else {
        const initialVisibility: Record<string, boolean> = {};

        defaultVisibleValues.forEach((value) => {
          initialVisibility[value] = true;
        });
        setVisibility(initialVisibility);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && Object.keys(visibility).length > 0) {
      sessionStorage.setItem(storageKey, JSON.stringify(visibility));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibility]);

  const toggleVisibility = (fullKey: string) => {
    setVisibility((prev) => ({
      ...prev,
      [fullKey]: !(prev[fullKey] ?? defaultVisibleValues.includes(fullKey)),
    }));
  };

  const isVisible = (fullKey: string) => {
    return visibility[fullKey] ?? defaultVisibleValues.includes(fullKey);
  };

  return {
    visibility,
    toggleVisibility,
    isVisible,
    setVisibility,
    visibleItems: Object.keys(visibility).filter((key) => visibility[key]),
  };
}
