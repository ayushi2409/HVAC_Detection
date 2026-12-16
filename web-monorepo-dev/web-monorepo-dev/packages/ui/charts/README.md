# Chart System Documentation

This documentation covers how to use and create charts in the nClarity web application using AG Charts Enterprise.

## Overview

The chart system uses **AG Charts Enterprise** as the primary charting library, providing modern, feature-rich chart visualizations with built-in data tables, download functionality, and responsive design.

## Table of Contents

1. [Chart Components](#chart-components)
2. [Data Structure](#data-structure)
3. [Creating a New Chart](#creating-a-new-chart)
4. [Creating a Gauge Chart](#creating-a-gauge-chart)
5. [Chart Hooks](#chart-hooks)
6. [Chart Configuration](#chart-configuration)
7. [Chart Mapping](#chart-mapping)
8. [Best Practices](#best-practices)

## Chart Components

### 1. LineChart

**Location**: `packages/ui/charts/line.tsx`

The primary chart component using AG Charts Enterprise.

```tsx
import { LineChart } from "@nclarity/ui";

<LineChart options={chartOptions} title="Chart Title">
  <TimeSelector />
</LineChart>;
```

**Props:**

- `options: AgChartOptions` - AG Charts configuration object
- `title?: string` - Chart title
- `children?: React.ReactNode` - Usually TimeSelector component

**Features:**

- Automatic table data extraction
- Built-in download functionality (PNG format)
- Full-screen mode
- Data table toggle
- Responsive overflow handling
- nClarity theme application

### 2. ChartTable

**Location**: `packages/ui/charts/shared-table.tsx`

Data table component for displaying chart data in tabular format.

```tsx
<ChartTable data={tableData} />
```

**Props:**

- `data: Record<string, number | string>[]` - Array of data objects

**Features:**

- Automatic column detection from data keys
- Time column formatting
- Horizontal scrolling for wide tables
- Responsive design
- Empty state handling

### 3. GaugeChart

**Location**: `packages/ui/charts/gauge.tsx`

Radial gauge component using AG Charts for displaying single-value metrics with optional range indicators.

```tsx
import { GaugeChart } from "@nclarity/ui";

<GaugeChart
  options={gaugeOptions}
  title="Pressure Gauge"
  labels={[
    { key: "Temperature", value: 75.2, unit: "°F" },
    { key: "Humidity", value: 45, unit: "%" },
  ]}
  unit="PSI"
/>;
```

**Props:**

- `options: AgRadialGaugeOptions` - AG Charts radial gauge configuration
- `title: string` - Gauge title displayed below the gauge
- `labels?: Array<LabelItem>` - Additional metric labels displayed below title
- `unit?: string` - Default unit for labels
- `...HTMLAttributes` - Standard div attributes

**Label Item Structure:**

```typescript
type LabelItem = {
  key: string; // Label name
  value?: number; // Primary value
  value2?: number; // Secondary value (optional)
  unit?: string; // Primary unit
  unit2?: string; // Secondary unit (optional)
  className?: string; // Custom CSS classes
};
```

**Features:**

- Radial gauge visualization with customizable angles (-140° to 140°)
- Target range indicators with custom shapes
- Automatic value formatting and digit significance
- Responsive layout with flexible label grid
- nClarity theme integration
- Tooltip disabled by default for cleaner appearance

### 4. ChartSkeleton

**Location**: `packages/ui/charts/skeleton.tsx`

Wrapper component providing chart controls and layout.

```tsx
<ChartSkeleton
  title="Chart Title"
  TimeSelector={<TimeSelector />}
  onDownload={() => chartRef.current?.download()}
  onShowTable={() => setShowTable(!showTable)}
  onFullScreen={(open) => setIsFullScreen(open)}
>
  <AgCharts options={chartOptions} />
</ChartSkeleton>
```

## Data Structure

### Chart Data Format

All chart data must include a `_time` column for time-series data:

```typescript
type ChartData = {
  _time: Date | string;
  [measureKey: string]: number | string | Date | null;
}[];
```

### AG Charts Options Structure

```typescript
const agChartOptions: AgChartOptions = {
  data: chartData,
  series: [
    {
      type: "line",
      xKey: "_time",
      yKey: "measureKey",
      yName: "Display Name",
      stroke: "#color",
      connectMissingData: true,
      interpolation: { type: "linear" },
      marker: { enabled: false },
    },
  ],
  axes: [
    {
      type: "unit-time",
      unit: "minute",
      position: "bottom",
      label: {
        autoRotate: false,
        formatter: ({ value }) => formatTime(value),
      },
    },
    {
      type: "number",
      position: "left",
      keys: ["measureKey1", "measureKey2"],
    },
  ],
};
```

### AG Radial Gauge Options Structure

```typescript
const agGaugeOptions: AgRadialGaugeOptions = {
  type: "radial-gauge",
  value: 75.5, // Current gauge value
  scale: {
    min: 0,
    max: 100,
    label: {
      enabled: true,
      color: "#333",
      spacing: 10,
    },
    interval: {
      values: [0, 100], // Scale tick marks
    },
  },
  bar: {
    fill: "#ff6b6b", // Gauge bar color
  },
  label: {
    color: "#333",
    fontWeight: "bold",
  },
  secondaryLabel: {
    text: "PSI", // Unit label
  },
  // Optional: Target range indicators
  targets: [
    {
      value: 20, // Start position
      placement: "middle",
      shape: createTrapeziumRangeShape, // Custom shape function
      fill: "rgba(0, 0, 0, 0.1)",
      stroke: "#000",
      strokeWidth: 2,
      size: 30, // Range size (end - start)
    },
  ],
};
```

## Creating a New Chart

### Step 1: Create Chart Hook

Create a custom hook to manage chart data and options:

```typescript
// hooks/useMyChart.ts
export function useMyChart(
  measures: ChartMapping[keyof ChartMapping][],
  equipmentProfile?: xEquipmentProfiles.EquipmentProfile,
) {
  const { startDate, endDate, bucket } = useTimeSelectorStore();
  const { equipmentId } = useParams<{ equipmentId: string }>();

  // Filter measures for this chart
  const chartMeasures = measures.filter((m) => m.chart.includes("myChart"));

  // Build flux query
  const fluxQuery = getMyChartFluxQuery({
    measures: chartMeasures.map((m) => m.key),
    equipmentId,
    from: startDate,
    to: endDate,
    bucket,
  });

  // Fetch telemetry data
  const telemetryQuery = useQuery({
    queryKey: [
      "telemetry",
      "myChart",
      equipmentId,
      startDate.toString(),
      endDate.toString(),
      bucket,
    ],
    queryFn: () => TelemetryService.getTelemetryWithQuery(fluxQuery),
    enabled: startDate < endDate,
    refetchOnWindowFocus: false,
  });

  // Process data for AG Charts
  const chartOptions = useMemo(() => {
    return buildAgChartOptions(telemetryQuery.data, chartMeasures);
  }, [telemetryQuery.data, chartMeasures]);

  return {
    chartOptions,
    isLoadingTelemetry: telemetryQuery.isLoading,
    startDate,
    endDate,
  };
}
```

### Step 2: Create Chart Component

```tsx
// components/charts/myChart.tsx
const MyChart = forwardRef<
  HTMLDivElement,
  {
    measures: ChartMapping[keyof ChartMapping][];
    equipmentProfile?: xEquipmentProfiles.EquipmentProfile;
  }
>((props, ref) => {
  const { measures, equipmentProfile } = props;
  const { chartOptions, isLoadingTelemetry, startDate, endDate } = useMyChart(
    measures,
    equipmentProfile,
  );
  const { onShiftTimeRequest, canMoveForward } = useShiftTimeRange();

  if (isLoadingTelemetry) {
    return <LoadingLineChart />;
  }

  return (
    <div
      ref={ref}
      className="my-6 grid min-w-0 grid-cols-[auto_1fr_auto] items-stretch gap-4 rounded-md border border-solid border-gray-50 bg-white shadow-md"
    >
      <ShiftChartButton
        className="h-full justify-self-start"
        onClick={() => onShiftTimeRequest("backward")}
      >
        <ChevronLeftIcon className="text-brand h-4 w-4" />
      </ShiftChartButton>

      <div className="w-full min-w-0 overflow-hidden">
        <LineChart options={chartOptions} title="My Chart">
          <TimeSelector />
        </LineChart>
      </div>

      <ShiftChartButton
        className="h-full justify-self-end"
        disabled={!canMoveForward}
        onClick={() => onShiftTimeRequest("forward")}
      >
        <ChevronRightIcon className="h-4 w-4" />
      </ShiftChartButton>
    </div>
  );
});

MyChart.displayName = "MyChart";
export default MyChart;
```

### Step 3: Add Chart Mapping

Add your chart configuration to the chart mapping:

```typescript
// factory.ts
export const CHARTS_MAPPING: ChartMapperConstant = {
  // ... existing mappings
  myChart: [
    { label: "Measure 1", value: "measure1Key", color: "#FF0000" },
    { label: "Measure 2", value: "measure2Key", color: "#00FF00" },
    // ... more measures
  ],
};
```

### Step 4: Create Flux Query

```typescript
// influxQueries.ts
export function getMyChartFluxQuery({
  measures,
  equipmentId,
  from,
  to,
  bucket,
}: {
  measures: string[];
  equipmentId: string;
  from: DateTime;
  to: DateTime;
  bucket: string;
}) {
  return `
    from(bucket: "${bucket}")
      |> range(start: ${from.toISO()}, stop: ${to.toISO()})
      |> filter(fn: (r) => r["equipmentId"] == "${equipmentId}")
      |> filter(fn: (r) => contains(value: r["_field"], set: ${JSON.stringify(
        measures,
      )}))
      |> aggregateWindow(every: 1m, fn: mean, createEmpty: false)
      |> pivot(rowKey:["_time"], columnKey: ["_field"], valueColumn: "_value")
  `;
}
```

## Creating a Gauge Chart

Gauge charts are used for displaying single-value metrics with optional target ranges. They are ideal for showing pressure readings, temperature values, or any metric with a defined scale.

### Step 1: Create Gauge Hook

```typescript
// hooks/usePressureGauge.ts
export function usePressureGauge(deviceId: string, circuit: number) {
  const telemetryQuery = useQuery({
    queryKey: ["telemetry-gauges", deviceId, circuit],
    queryFn: () =>
      TelemetryService.getTelemetryForGauges({
        equipmentId: deviceId,
        selectedCircuit: circuit,
      }),
  });

  const telemetryRecord = telemetryQuery?.data;

  // Build gauge options
  const gaugeOptions: AgRadialGaugeOptions = useMemo(() => {
    if (!telemetryRecord) return null;

    const currentValue =
      (telemetryRecord[`pressure-${circuit}`] as number) ?? 0;
    const targetLow = telemetryRecord?.targetPressureLow ?? 20;
    const targetHigh = telemetryRecord?.targetPressureHigh ?? 80;

    return {
      type: "radial-gauge",
      value: currentValue,
      scale: {
        min: 0,
        max: 100,
        label: {
          enabled: true,
          color: "#C74D43",
          spacing: 10,
        },
      },
      bar: {
        fill: "#C74D43",
      },
      secondaryLabel: {
        text: "PSI",
      },
      label: {
        color: "#C74D43",
        fontWeight: "bold",
      },
      // Add target range if available
      ...(targetLow && targetHigh
        ? {
            targets: [
              {
                value: targetLow,
                placement: "middle",
                shape: createTrapeziumRangeShape,
                fill: "rgba(0, 0, 0, 0.1)",
                stroke: "#000",
                strokeWidth: 2,
                size: targetHigh - targetLow,
              },
            ],
          }
        : {}),
    };
  }, [telemetryRecord, circuit]);

  // Prepare labels for additional metrics
  const labels = useMemo(() => {
    if (!telemetryRecord) return [];

    return [
      {
        key: "Temperature",
        value: telemetryRecord[`temp-${circuit}`] as number,
        unit: "°F",
      },
      {
        key: "Humidity",
        value: telemetryRecord[`humidity-${circuit}`] as number,
        unit: "%",
      },
    ];
  }, [telemetryRecord, circuit]);

  return {
    gaugeOptions,
    labels,
    isLoading: telemetryQuery.isLoading,
  };
}
```

### Step 2: Create Gauge Component

```typescript
// components/PressureGauge.tsx
export function PressureGauge({
  deviceId,
  circuit,
}: {
  deviceId: string;
  circuit: number;
}) {
  const { gaugeOptions, labels, isLoading } = usePressureGauge(
    deviceId,
    circuit,
  );

  if (isLoading || !gaugeOptions) {
    return <EmptyGauge gaugeType="pressure" />;
  }

  return (
    <GaugeChart
      options={gaugeOptions}
      title="Pressure Gauge"
      labels={labels}
      unit="PSI"
    />
  );
}
```

### Step 3: Custom Target Shapes

For custom target range indicators, use the `createTrapeziumRangeShape` helper:

```typescript
import { createTrapeziumRangeShape } from "@nclarity/ui";

// The shape function creates a trapezium indicator on the gauge
const targets = [
  {
    value: startValue, // Where the range starts
    placement: "middle", // Position on gauge arc
    shape: createTrapeziumRangeShape, // Custom shape function
    fill: "rgba(0, 0, 0, 0.1)", // Fill color
    stroke: "#000", // Border color
    strokeWidth: 2, // Border width
    size: endValue - startValue, // Range size
  },
];
```

## Chart Hooks

### Common Hook Patterns

All chart hooks should follow this pattern:

1. **State Management**: Use `useTimeSelectorStore()` for time range
2. **Data Fetching**: Use `useQuery()` with proper cache keys
3. **Data Processing**: Transform telemetry data to AG Chart options
4. **Loading States**: Return loading state for UI feedback

### Required Returns

```typescript
return {
  chartOptions: AgChartOptions,
  isLoadingTelemetry: boolean,
  startDate: DateTime,
  endDate: DateTime,
};
```

## Chart Configuration

### AG Charts Configuration

#### Series Types

- `line` - Line charts for continuous data
- `area` - Area charts for stacked data
- `bar` - Bar charts for categorical data
- `scatter` - Scatter plots for correlation

#### Axes Configuration

- `unit-time` - Time axis with automatic formatting
- `number` - Numeric axis with optional min/max
- `category` - Categorical axis for discrete values

#### Styling

- Use `nclarityTheme` for consistent styling
- Define colors in chart mapping
- Enable/disable markers based on data density

### Performance Configuration

```typescript
// For large datasets
const chartOptions: AgChartOptions = {
  data: optimizedData,
  series: [...],
  // Enable performance optimizations
  animation: { enabled: false }, // Disable for large datasets
  // Limit data points if needed
};
```

### Gauge Configuration

#### Basic Gauge Setup

```typescript
const basicGaugeOptions: AgRadialGaugeOptions = {
  type: "radial-gauge",
  value: 75.5, // Current value to display
  scale: {
    min: 0, // Minimum scale value
    max: 100, // Maximum scale value
    label: {
      enabled: true, // Show scale labels
      color: "#333", // Label color
      spacing: 10, // Space between labels
    },
  },
  bar: {
    fill: "#ff6b6b", // Gauge bar color
  },
  label: {
    color: "#333", // Value label color
    fontWeight: "bold", // Value label weight
  },
  secondaryLabel: {
    text: "PSI", // Unit label
  },
};
```

#### Advanced Gauge with Target Ranges

```typescript
const advancedGaugeOptions: AgRadialGaugeOptions = {
  type: "radial-gauge",
  value: currentValue,
  scale: {
    min: 0,
    max: refrigerant.limHi, // Dynamic max from equipment profile
    label: {
      enabled: true,
      color: activeColor,
      spacing: 10,
    },
    interval: {
      values: [0, refrigerant.limHi], // Custom tick positions
    },
  },
  bar: {
    fill: activeColor, // Dynamic color
  },
  label: {
    color: activeColor,
    fontWeight: "bold",
  },
  secondaryLabel: {
    text: mainUnit, // Dynamic unit
  },
  // Conditional target ranges
  targets:
    rangeFrom && rangeTo
      ? [
          {
            value: rangeFrom, // Range start value
            placement: "middle", // Position on gauge arc
            shape: createTrapeziumRangeShape, // Custom shape
            fill: "rgba(0, 0, 0, 0.1)", // Semi-transparent fill
            stroke: "#000", // Border color
            strokeWidth: 2, // Border thickness
            size: rangeTo - rangeFrom, // Range size
          },
        ]
      : [],
};
```

#### Gauge Styling Options

```typescript
// Color schemes for different gauge types
const GAUGE_COLORS = {
  pressure: "#C74D43", // Red for pressure
  temperature: "#ff7f0e", // Orange for temperature
  flow: "#2ca02c", // Green for flow
  efficiency: "#1f77b4", // Blue for efficiency
};

// Angle configurations
const GAUGE_ANGLES = {
  startAngle: -140, // Start angle (degrees)
  endAngle: 140, // End angle (degrees)
  // Total arc: 280 degrees
};
```

## Chart Mapping

### Structure

```typescript
export type ChartItem = {
  color: string; // Hex color code
  label: string; // Display name
  value: string; // Measure key
};

export type ChartDeltaItem = {
  color: string;
  label: string;
  name: "deltat" | "deltah";
  value: Array<keyof MeasuresRecord>;
};
```

### Color Guidelines

Use consistent color schemes:

- Primary measures: Blue tones (#1f77b4, #2ca02c)
- Temperature: Red/Orange tones (#ff7f0e, #d62728)
- Pressure: Purple tones (#9467bd, #8c564b)
- Status: Green/Red for on/off states

## Best Practices

### Performance

1. **Memoize chart options** to prevent unnecessary re-renders
2. **Use proper cache keys** in useQuery for efficient data fetching
3. **Implement loading states** for better user experience
4. **Limit data points** for large datasets (>1000 points)

### Data Handling

1. **Always include `_time` column** in chart data
2. **Handle missing data gracefully** with null values
3. **Validate data structure** before rendering
4. **Use proper data types** (Date objects for time, numbers for values)

### UI/UX

1. **Implement responsive design** with proper overflow handling
2. **Provide data table access** for detailed analysis
3. **Include download functionality** for data export
4. **Use consistent styling** across all charts

### Code Organization

1. **Separate concerns**: hooks for data, components for UI
2. **Follow naming conventions**: useChartName, ChartNameChart
3. **Document complex logic** with inline comments
4. **Use TypeScript** for type safety

### Testing

1. **Test with empty data** to ensure graceful handling
2. **Test loading states** for proper UI feedback
3. **Validate chart options** structure
4. **Test responsive behavior** on different screen sizes

### Gauge Charts

1. **Use appropriate scale ranges** - Set min/max values that make sense for your data
2. **Implement conditional target ranges** - Only show ranges when data is valid
3. **Choose meaningful colors** - Use consistent color schemes for gauge types
4. **Handle edge cases** - Gracefully handle missing or invalid telemetry data
5. **Optimize for readability** - Ensure labels and values are clearly visible
6. **Use proper units** - Always display appropriate units for measurements
7. **Implement loading states** - Show empty gauge components during data loading
8. **Validate range logic** - Ensure target ranges make sense (low < high)

#### Gauge-Specific Patterns

```typescript
// ✅ Good: Conditional target ranges
const targets =
  rangeFrom && rangeTo && rangeFrom < rangeTo
    ? [
        {
          value: rangeFrom,
          size: rangeTo - rangeFrom,
          // ... other properties
        },
      ]
    : [];

// ✅ Good: Fallback values for missing data
const currentValue = (telemetryRecord?.[pressureKey] as number) ?? 0;
const maxValue = refrigerant?.limHi ?? 100;

// ✅ Good: Proper unit conversion
const tempInFahrenheit = tempCelsius
  ? math.unit(tempCelsius, "degC").toNumber("degF")
  : undefined;

// ✅ Good: Meaningful color coding
const gaugeColor = isInRange(currentValue, targetLow, targetHigh)
  ? "#2ca02c" // Green for normal
  : "#d62728"; // Red for out of range
```

## Common Issues and Solutions

### Table Overflow

- Use `min-w-0` and `overflow-hidden` on parent containers
- Implement proper scrolling with `overflow-auto`
- Ensure table containers respect parent constraints

### Performance Issues

- Implement data virtualization for large datasets
- Use proper memoization for expensive calculations
- Optimize query frequency and caching

### Data Synchronization

- Use consistent cache keys across related components
- Implement proper loading states during data fetching
- Handle race conditions in data updates

### Gauge Chart Issues

#### Target Ranges Not Displaying

```typescript
// ❌ Problem: Range not showing
const targets = [
  {
    value: undefined, // Invalid value
    size: NaN, // Invalid size
  },
];

// ✅ Solution: Validate range values
const targets =
  rangeFrom && rangeTo && rangeFrom < rangeTo
    ? [
        {
          value: rangeFrom,
          placement: "middle",
          shape: createTrapeziumRangeShape,
          fill: "rgba(0, 0, 0, 0.1)",
          stroke: "#000",
          strokeWidth: 2,
          size: rangeTo - rangeFrom,
        },
      ]
    : [];
```

#### Gauge Value Not Updating

```typescript
// ❌ Problem: Static value
const gaugeOptions = {
  value: 0, // Hardcoded value
};

// ✅ Solution: Use reactive data
const gaugeOptions = useMemo(
  () => ({
    value: (telemetryRecord?.[measureKey] as number) ?? 0,
  }),
  [telemetryRecord, measureKey],
);
```

#### Scale Issues

```typescript
// ❌ Problem: Fixed scale
const scale = {
  min: 0,
  max: 100, // May not fit data range
};

// ✅ Solution: Dynamic scale
const scale = {
  min: 0,
  max: equipmentProfile?.maxPressure ?? 100,
  interval: {
    values: [0, equipmentProfile?.maxPressure ?? 100],
  },
};
```

## Migration from Legacy Charts

If migrating from Highcharts or other libraries:

1. **Update chart options** to AG Charts format
2. **Replace series configuration** with AG Charts series types
3. **Update axis configuration** to AG Charts axes format
4. **Test data table functionality** with new format
5. **Verify responsive behavior** and styling
