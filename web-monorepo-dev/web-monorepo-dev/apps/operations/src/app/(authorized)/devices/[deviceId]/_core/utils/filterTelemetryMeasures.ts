import type { MeasureItem } from "@/app/(authorized)/devices/explorer/_core/service.ssr";

export class TelemetryMeasureFilter {
  private readonly MULTI_CKT_COUNT = 4;
  private readonly MULTI_ONLY_COUNT = 3;

  /**
   * Filters out Fahrenheit temperature measures (key ends with "F"),
   * then expands multiCkt to 4 keys and multi to 3 keys.
   */
  apply(measures: MeasureItem[]): MeasureItem[] {
    const filtered = this.filterOutFahrenheit(measures);

    return filtered.flatMap((m) => this.expandToItems(m));
  }

  /**
   * Convenience: apply filter and expand in one call without instantiating.
   */
  static filterAndExpand(measures: MeasureItem[]): MeasureItem[] {
    return new TelemetryMeasureFilter().apply(measures);
  }

  private isFahrenheitTemperature(measure: MeasureItem): boolean {
    const key = measure.key ?? "";

    return key.endsWith("F") && measure.unitType === "temperature";
  }

  private filterOutFahrenheit(measures: MeasureItem[]): MeasureItem[] {
    return measures.filter((m) => !this.isFahrenheitTemperature(m));
  }

  private getExpandedKeys(measure: MeasureItem): string[] {
    const key = measure.key;

    if (!key) return [];

    let count = 1;

    if (measure.multiCkt) count = this.MULTI_CKT_COUNT;
    else if (measure.multi) count = this.MULTI_ONLY_COUNT;

    if (count === 1) return [key];

    return Array.from({ length: count }, (_, i) => `${key}-${i + 1}`);
  }

  private expandToItems(measure: MeasureItem): MeasureItem[] {
    const keys = this.getExpandedKeys(measure);

    if (keys.length <= 1) return keys.map((k) => ({ ...measure, key: k }));

    const baseText = measure.text ?? measure.key ?? "";

    return keys.map((k) => {
      const suffix = k.split("-").pop() ?? "";

      return { ...measure, key: k, text: `${baseText} ${suffix}`.trim() };
    });
  }
}
