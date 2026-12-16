export type UseSeriesVisibilityOptions = {
  storageKey: string;
  defaultVisibleValues: string[];
};

export function useSeriesVisibility({
  storageKey,
  defaultVisibleValues,
}: UseSeriesVisibilityOptions) {
  const defaultVisibility: Record<string, boolean> = {
    callForCool: true,
    callForHeat: true,
    noCall: true,
    pc: true,
  };

  defaultVisibleValues.forEach((value) => {
    defaultVisibility[value] = true;
  });

  const visibility = (() => {
    if (typeof window === "undefined") {
      return defaultVisibility;
    }

    const saved = sessionStorage.getItem(storageKey);

    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);

        return defaultVisibility;
      }
    }

    return defaultVisibility;
  })();

  const setVisibility = (key: string, value?: boolean) => {
    if (typeof window === "undefined") {
      return;
    }

    const unparsedVisibility = sessionStorage.getItem(storageKey);
    const visibility = unparsedVisibility
      ? JSON.parse(unparsedVisibility)
      : defaultVisibility;
    const newVisibility = {
      ...visibility,
      [key]: value ?? !visibility[key],
    };

    sessionStorage.setItem(
      storageKey,
      JSON.stringify({
        ...visibility,
        ...newVisibility,
      }),
    );
  };

  const isVisible = (fullKey: string) => {
    if (typeof window === "undefined") {
      return defaultVisibleValues.includes(fullKey);
    }

    const unparsedVisibility = sessionStorage.getItem(storageKey);
    const visibility = unparsedVisibility
      ? JSON.parse(unparsedVisibility)
      : defaultVisibility;

    return visibility[fullKey] ?? defaultVisibleValues.includes(fullKey);
  };

  return {
    visibility,
    isVisible,
    setVisibility,
    visibleItems: Object.keys(visibility).filter((key) => visibility[key]),
  };
}
