import type {
  AgCartesianSeriesOptions,
  AgLineSeriesOptionsKeys,
} from "ag-charts-enterprise";

type UseMarkVisibleSeriesOptions<T> = {
  series?: AgCartesianSeriesOptions<T>[];
  visibleItems: string[];
};

export function useMarkVisibleSeries<T>({
  series,
  visibleItems,
}: UseMarkVisibleSeriesOptions<T>): AgLineSeriesOptionsKeys<T>[] | undefined {
  if (!series) {
    return undefined;
  }

  const casted = series as AgLineSeriesOptionsKeys<T>[];

  return casted.map((s) => ({
    ...s,
    visible: visibleItems.includes(s.yKey),
  }));
}
