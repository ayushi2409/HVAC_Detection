# Chart Examples

This document provides practical examples of implementing charts using AG Charts Enterprise.

## Basic Line Chart Example

### 1. Simple AG Charts Implementation

```tsx
// hooks/useTemperatureChart.ts

// components/TemperatureChart.tsx
import { LineChart } from "@nclarity/ui";
import { useQuery } from "@tanstack/react-query";
import { AgChartOptions } from "ag-charts-community";
import { useParams } from "next/navigation";
import { useMemo } from "react";

export function useTemperatureChart() {
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const { startDate, endDate, bucket } = useTimeSelectorStore();

  const telemetryQuery = useQuery({
    queryKey: [
      "temperature",
      equipmentId,
      startDate.toString(),
      endDate.toString(),
    ],
    queryFn: () => fetchTemperatureData(equipmentId, startDate, endDate),
    enabled: startDate < endDate,
  });

  const chartOptions: AgChartOptions = useMemo(
    () => ({
      data: telemetryQuery.data || [],
      series: [
        {
          type: "line",
          xKey: "_time",
          yKey: "temperature",
          yName: "Temperature (°F)",
          stroke: "#ff6b6b",
          connectMissingData: true,
          marker: { enabled: false },
        },
      ],
      axes: [
        {
          type: "unit-time",
          unit: "minute",
          position: "bottom",
        },
        {
          type: "number",
          position: "left",
          keys: ["temperature"],
        },
      ],
    }),
    [telemetryQuery.data],
  );

  return {
    chartOptions,
    isLoading: telemetryQuery.isLoading,
  };
}

export function TemperatureChart() {
  const { chartOptions, isLoading } = useTemperatureChart();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return <LineChart options={chartOptions} title="Temperature Chart" />;
}
```

## Multi-Series Chart Example

### 2. Multiple Temperature Sensors

```tsx
// hooks/useMultiTemperatureChart.ts
export function useMultiTemperatureChart(measures: ChartMapping[]) {
  const temperatureMeasures = measures.filter((m) =>
    m.chart.includes("temperature"),
  );

  const chartOptions: AgChartOptions = useMemo(() => {
    const series = temperatureMeasures.map((measure) => ({
      type: "line" as const,
      xKey: "_time",
      yKey: measure.key,
      yName: measure.label,
      stroke: measure.color,
      connectMissingData: true,
      marker: { enabled: false },
    }));

    return {
      data: telemetryData,
      series,
      axes: [
        {
          type: "unit-time",
          unit: "minute",
          position: "bottom",
        },
        {
          type: "number",
          position: "left",
          keys: temperatureMeasures.map((m) => m.key),
        },
      ],
    };
  }, [telemetryData, temperatureMeasures]);

  return { chartOptions, isLoading };
}
```

## Dual-Axis Chart Example

### 3. Temperature and Pressure Chart

```tsx
// hooks/useTempPressureChart.ts
export function useTempPressureChart() {
  const chartOptions: AgChartOptions = useMemo(
    () => ({
      data: telemetryData,
      series: [
        // Temperature series
        {
          type: "line",
          xKey: "_time",
          yKey: "temperature",
          yName: "Temperature (°F)",
          stroke: "#ff6b6b",
        },
        // Pressure series
        {
          type: "line",
          xKey: "_time",
          yKey: "pressure",
          yName: "Pressure (PSI)",
          stroke: "#4ecdc4",
        },
      ],
      axes: [
        {
          type: "unit-time",
          unit: "minute",
          position: "bottom",
        },
        // Left axis for temperature
        {
          type: "number",
          position: "left",
          keys: ["temperature"],
          title: { text: "Temperature (°F)" },
        },
        // Right axis for pressure
        {
          type: "number",
          position: "right",
          keys: ["pressure"],
          title: { text: "Pressure (PSI)" },
        },
      ],
    }),
    [telemetryData],
  );

  return { chartOptions, isLoading };
}
```

## Area Chart with Stacking

### 4. Call Cycle Chart

```tsx
// hooks/useCallCycleChart.ts
export function useCallCycleChart() {
  const chartOptions: AgChartOptions = useMemo(
    () => ({
      data: callCycleData,
      series: [
        {
          type: "area",
          xKey: "_time",
          yKey: "callForCool",
          yName: "Call for Cool",
          fill: "#4ecdc4",
          fillOpacity: 0.7,
          stacked: true,
        },
        {
          type: "area",
          xKey: "_time",
          yKey: "callForHeat",
          yName: "Call for Heat",
          fill: "#ff6b6b",
          fillOpacity: 0.7,
          stacked: true,
        },
        {
          type: "area",
          xKey: "_time",
          yKey: "noCall",
          yName: "No Call",
          fill: "#95a5a6",
          fillOpacity: 0.7,
          stacked: true,
        },
      ],
      axes: [
        {
          type: "unit-time",
          unit: "minute",
          position: "bottom",
        },
        {
          type: "number",
          position: "left",
          keys: ["callForCool", "callForHeat", "noCall"],
          min: 0,
          max: 100,
        },
      ],
    }),
    [callCycleData],
  );

  return { chartOptions, isLoading };
}
```

## Chart with Navigation

### 5. Equipment Chart with Time Shifting

```tsx
// components/EquipmentChart.tsx
import { ShiftChartButton } from "@nclarity/shared";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid";

const EquipmentChart = forwardRef<HTMLDivElement, EquipmentChartProps>(
  (props, ref) => {
    const { measures, equipmentProfile } = props;
    const { chartOptions, isLoading } = useEquipmentChart(
      measures,
      equipmentProfile,
    );
    const { onShiftTimeRequest, canMoveForward } = useShiftTimeRange();

    if (isLoading) {
      return <LoadingLineChart />;
    }

    return (
      <div
        ref={ref}
        className="my-6 grid min-w-0 grid-cols-[auto_1fr_auto] items-stretch gap-4 rounded-md border border-solid border-gray-50 bg-white shadow-md"
      >
        {/* Left navigation button */}
        <ShiftChartButton
          className="h-full justify-self-start"
          onClick={() => onShiftTimeRequest("backward")}
        >
          <ChevronLeftIcon className="text-brand h-4 w-4" />
        </ShiftChartButton>

        {/* Chart content */}
        <div className="w-full min-w-0 overflow-hidden">
          <div className="grid grid-cols-12 items-center justify-between">
            <h3 className="col-span-4 m-0 text-base font-bold text-gray-900">
              Equipment Data
            </h3>
            <TimeSelector />
          </div>
          <LineChart options={chartOptions} />
        </div>

        {/* Right navigation button */}
        <ShiftChartButton
          className="h-full justify-self-end"
          disabled={!canMoveForward}
          onClick={() => onShiftTimeRequest("forward")}
        >
          <ChevronRightIcon className="h-4 w-4" />
        </ShiftChartButton>
      </div>
    );
  },
);
```

## Data Processing Examples

### 6. Data Transformation

```tsx
// utils/chartDataTransform.ts
export function transformTelemetryToChartData(
  telemetryRecords: TelemetryRecord[],
  measures: ChartMapping[],
): ChartData[] {
  return telemetryRecords.map((record) => {
    const chartData: ChartData = {
      _time: new Date(record._time),
    };

    measures.forEach((measure) => {
      const value = record[measure.key];
      chartData[measure.key] = value !== undefined ? Number(value) : null;
    });

    return chartData;
  });
}

export function buildAgChartSeries(
  measures: ChartMapping[],
): AgCartesianSeriesOptions[] {
  return measures.map((measure) => ({
    type: "line",
    xKey: "_time",
    yKey: measure.key,
    yName: measure.label,
    stroke: measure.color,
    connectMissingData: true,
    interpolation: { type: "linear" },
    marker: { enabled: false },
  }));
}

export function buildAgChartAxes(
  measures: ChartMapping[],
  buildingTimezone: string,
): AgAxisOptions[] {
  return [
    {
      type: "unit-time",
      unit: "minute",
      position: "bottom",
      label: {
        autoRotate: false,
        formatter: ({ value }: { value: Date }) =>
          DateTime.fromJSDate(value, { zone: "utc" }).toBuildingTime(
            buildingTimezone,
            true,
          ),
      },
    },
    {
      type: "number",
      position: "left",
      keys: measures.map((m) => m.key),
      nice: false,
    },
  ];
}
```

## Error Handling Examples

### 7. Robust Chart Implementation

```tsx
// hooks/useRobustChart.ts
export function useRobustChart(measures: ChartMapping[]) {
  const [error, setError] = useState<string | null>(null);

  const telemetryQuery = useQuery({
    queryKey: ["telemetry", measures.map((m) => m.key)],
    queryFn: () => fetchTelemetryData(measures),
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Unknown error");
    },
    retry: 3,
    retryDelay: 1000,
  });

  const chartOptions = useMemo(() => {
    try {
      if (!telemetryQuery.data?.length) {
        return getEmptyChartOptions();
      }

      return buildChartOptions(telemetryQuery.data, measures);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Chart configuration error",
      );
      return getEmptyChartOptions();
    }
  }, [telemetryQuery.data, measures]);

  return {
    chartOptions,
    isLoading: telemetryQuery.isLoading,
    error,
    hasData: Boolean(telemetryQuery.data?.length),
  };
}

// components/RobustChart.tsx
export function RobustChart({ measures }: { measures: ChartMapping[] }) {
  const { chartOptions, isLoading, error, hasData } = useRobustChart(measures);

  if (isLoading) {
    return <LoadingLineChart />;
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center rounded-md bg-gray-50">
        <div className="text-center">
          <p className="font-medium text-red-600">Chart Error</p>
          <p className="text-sm text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!hasData) {
    return (
      <div className="flex h-64 items-center justify-center rounded-md bg-gray-50">
        <p className="text-gray-600">
          No data available for the selected time range
        </p>
      </div>
    );
  }

  return <LineChart options={chartOptions} title="Equipment Data" />;
}

function getEmptyChartOptions(): AgChartOptions {
  return {
    data: [],
    series: [],
    axes: [
      {
        type: "unit-time",
        unit: "minute",
        position: "bottom",
      },
      {
        type: "number",
        position: "left",
        keys: [],
      },
    ],
  };
}
```

## Performance Optimization Examples

### 8. Optimized Large Dataset Chart

```tsx
// hooks/useOptimizedChart.ts
export function useOptimizedChart(measures: ChartMapping[]) {
  // Memoize expensive calculations
  const measureKeys = useMemo(() => measures.map((m) => m.key), [measures]);

  // Debounce time range changes
  const debouncedTimeRange = useDebounce({ startDate, endDate }, 300);

  const telemetryQuery = useQuery({
    queryKey: ["telemetry", measureKeys, debouncedTimeRange],
    queryFn: () => fetchTelemetryData(measureKeys, debouncedTimeRange),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    keepPreviousData: true,
  });

  // Optimize data for large datasets
  const optimizedData = useMemo(() => {
    if (!telemetryQuery.data) return [];

    // Limit data points for performance
    if (telemetryQuery.data.length > 1000) {
      const step = Math.ceil(telemetryQuery.data.length / 1000);
      return telemetryQuery.data.filter((_, index) => index % step === 0);
    }

    return telemetryQuery.data;
  }, [telemetryQuery.data]);

  // Memoize chart options with deep comparison
  const chartOptions = useMemo(() => {
    if (!optimizedData.length) return getEmptyChartOptions();

    return {
      data: optimizedData,
      series: measures.map((measure) => ({
        type: "line" as const,
        xKey: "_time",
        yKey: measure.key,
        yName: measure.label,
        stroke: measure.color,
        connectMissingData: true,
        marker: {
          enabled: optimizedData.length < 100, // Only show markers for small datasets
        },
      })),
      // Disable animations for large datasets
      animation: {
        enabled: optimizedData.length < 500,
      },
    };
  }, [optimizedData, measures]);

  return {
    chartOptions,
    isLoading: telemetryQuery.isLoading,
    isFetching: telemetryQuery.isFetching,
  };
}
```

## Testing Examples

### 9. Chart Component Tests

```tsx
// __tests__/TemperatureChart.test.tsx

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";

import { TemperatureChart } from "../TemperatureChart";

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

const mockTemperatureData = [
  { _time: new Date("2023-01-01T10:00:00Z"), temperature: 72.5 },
  { _time: new Date("2023-01-01T10:01:00Z"), temperature: 73.0 },
  { _time: new Date("2023-01-01T10:02:00Z"), temperature: 72.8 },
];

describe("TemperatureChart", () => {
  it("renders loading state", () => {
    const queryClient = createTestQueryClient();

    render(
      <QueryClientProvider client={queryClient}>
        <TemperatureChart />
      </QueryClientProvider>,
    );

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("renders chart with data", async () => {
    const queryClient = createTestQueryClient();

    // Mock successful data fetch
    queryClient.setQueryData(["temperature"], mockTemperatureData);

    render(
      <QueryClientProvider client={queryClient}>
        <TemperatureChart />
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTitle("Temperature Chart")).toBeInTheDocument();
    });
  });

  it("handles empty data gracefully", async () => {
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(["temperature"], []);

    render(
      <QueryClientProvider client={queryClient}>
        <TemperatureChart />
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText("No data available")).toBeInTheDocument();
    });
  });

  it("validates chart options structure", () => {
    const chartOptions = {
      data: mockTemperatureData,
      series: [
        {
          type: "line",
          xKey: "_time",
          yKey: "temperature",
          yName: "Temperature (°F)",
        },
      ],
    };

    expect(chartOptions.data).toHaveLength(3);
    expect(chartOptions.series[0].xKey).toBe("_time");
    expect(chartOptions.data[0]).toHaveProperty("_time");
    expect(chartOptions.data[0]).toHaveProperty("temperature");
  });
});
```

## Advanced Chart Examples

### 10. Custom Tooltip and Formatting

```tsx
// hooks/useAdvancedChart.ts
export function useAdvancedChart() {
  const chartOptions: AgChartOptions = useMemo(
    () => ({
      data: chartData,
      series: [
        {
          type: "line",
          xKey: "_time",
          yKey: "temperature",
          yName: "Temperature",
          stroke: "#ff6b6b",
          tooltip: {
            renderer: ({ datum, xKey, yKey }) => ({
              title: `Time: ${new Date(datum[xKey]).toLocaleString()}`,
              content: `Temperature: ${datum[yKey]?.toFixed(1)}°F`,
            }),
          },
        },
      ],
      axes: [
        {
          type: "unit-time",
          unit: "minute",
          position: "bottom",
          label: {
            formatter: ({ value }) =>
              new Date(value).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
          },
        },
        {
          type: "number",
          position: "left",
          keys: ["temperature"],
          label: {
            formatter: ({ value }) => `${value}°F`,
          },
        },
      ],
      tooltip: {
        class: "custom-tooltip",
      },
    }),
    [chartData],
  );

  return { chartOptions };
}
```

These examples demonstrate the key patterns and best practices for implementing charts using AG Charts Enterprise in the nClarity system. Each example builds upon the core infrastructure while showing different use cases and optimization strategies.
