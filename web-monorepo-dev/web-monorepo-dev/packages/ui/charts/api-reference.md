# Chart API Reference

This document provides detailed API documentation for all AG Charts-related components, hooks, and utilities.

## Components

### LineChart

**Location**: `packages/ui/charts/line.tsx`

Primary chart component using AG Charts Enterprise.

```tsx
interface BaseChartProps extends HTMLAttributes<HTMLDivElement> {
  options: AgChartOptions;
  title?: string;
  children?: React.ReactNode;
}

function LineChart(props: BaseChartProps): JSX.Element;
```

**Props:**

- `options` (required): AG Charts configuration object
- `title` (optional): Chart title displayed in skeleton
- `children` (optional): Usually TimeSelector component
- `...HTMLAttributes`: Standard div attributes

**Features:**

- Automatic table data extraction from chart options
- Built-in download functionality (PNG format)
- Full-screen mode support
- Data table toggle
- Responsive overflow handling
- nClarity theme application

**Example:**

```tsx
<LineChart
  options={agChartOptions}
  title="Temperature Chart"
  className="custom-chart"
>
  <TimeSelector />
</LineChart>
```

### ChartTable

**Location**: `packages/ui/charts/shared-table.tsx`

Data table component for displaying chart data in tabular format.

```tsx
interface ChartTableProps extends HTMLAttributes<HTMLTableElement> {
  data: Record<string, number | string>[];
}

function ChartTable(props: ChartTableProps): JSX.Element | null;
```

**Props:**

- `data` (required): Array of data objects with string/number values
- `className` (optional): Additional CSS classes
- `...HTMLAttributes`: Standard table attributes

**Features:**

- Automatic column detection from data keys
- Time column formatting with `_time` special handling
- Horizontal scrolling for wide tables
- Responsive design with proper overflow constraints
- Empty state handling (returns null for empty data)
- Sticky header for better UX

**Data Format:**

```tsx
const tableData = [
  { _time: "2023-01-01T10:00:00Z", temperature: 72.5, pressure: 14.7 },
  { _time: "2023-01-01T10:01:00Z", temperature: 73.0, pressure: 14.8 },
];
```

### ChartSkeleton

**Location**: `packages/ui/charts/skeleton.tsx`

Wrapper component providing chart controls and layout.

```tsx
interface ChartSkeletonProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  TimeSelector: React.ReactNode;
  children: React.ReactNode;
  onDownload?: () => void;
  onShowTable?: () => void;
  onFullScreen?: (open: boolean) => void;
}

function ChartSkeleton(props: ChartSkeletonProps): JSX.Element;
```

**Props:**

- `title` (optional): Chart title
- `TimeSelector` (required): Time selector component
- `children` (required): Chart component (AgCharts)
- `onDownload` (optional): Download handler function
- `onShowTable` (optional): Table toggle handler function
- `onFullScreen` (optional): Full-screen toggle handler function

**Features:**

- Dropdown menu with chart actions
- Responsive layout management
- Full-screen mode support
- Consistent styling across charts

## Types

### ChartData

```tsx
interface ChartData {
  _time: Date | string;
  [measureKey: string]: number | string | Date | null;
}

type ChartDataArray = ChartData[];
```

**Requirements:**

- Must include `_time` column for time-series data
- Time values should be Date objects or ISO strings
- Measure values can be numbers, strings, or null
- Null values are handled gracefully by AG Charts

### AgChartOptions

Extended from AG Charts library with nClarity-specific configurations.

```tsx
interface AgChartOptions {
  data: ChartData[];
  series: AgCartesianSeriesOptions[];
  axes?: AgAxisOptions[];
  theme?: AgChartTheme;
  tooltip?: AgTooltipOptions;
  animation?: AgAnimationOptions;
}
```

### AgCartesianSeriesOptions

```tsx
interface AgLineSeriesOptions {
  type: "line";
  xKey: string;
  yKey: string;
  yName?: string;
  stroke?: string;
  connectMissingData?: boolean;
  interpolation?: { type: "linear" | "step" };
  marker?: { enabled: boolean };
}

interface AgAreaSeriesOptions {
  type: "area";
  xKey: string;
  yKey: string;
  yName?: string;
  fill?: string;
  fillOpacity?: number;
  stacked?: boolean;
}
```

### ChartMapping

```tsx
interface ChartMapping {
  key: string; // Measure identifier
  label: string; // Display name
  color: string; // Hex color code
  chart: string[]; // Chart types this measure applies to
  convert?: boolean; // Whether to apply unit conversion
  unitType?: string; // Unit type for conversion
  multiCkt?: boolean; // Multi-circuit support
}
```

## Utilities

### extractTableData

**Location**: `packages/ui/charts/line.tsx`

Extracts table data from AG Chart options for display in ChartTable.

```tsx
function extractTableData(
  options: AgChartOptions,
): Record<string, number | string | boolean | null>[];
```

**Parameters:**

- `options`: AG Chart options object containing data

**Returns:**

- Array of data objects suitable for table display

**Throws:**

- Error if no `_time` column is found in data

**Example:**

```tsx
const tableData = extractTableData(chartOptions);
// Returns: [{ _time: "...", temperature: 72.5, pressure: 14.7 }, ...]
```

### buildAgChartSeries

Helper function to build AG Charts series from chart mappings.

```tsx
function buildAgChartSeries(
  measures: ChartMapping[],
): AgCartesianSeriesOptions[];
```

**Parameters:**

- `measures`: Array of chart mapping configurations

**Returns:**

- Array of AG Charts series options

**Example:**

```tsx
const series = buildAgChartSeries([
  { key: "temp", label: "Temperature", color: "#ff0000", chart: ["vapor"] },
]);
// Returns: [{ type: "line", xKey: "_time", yKey: "temp", yName: "Temperature", stroke: "#ff0000" }]
```

### buildAgChartAxes

Helper function to build AG Charts axes configuration.

```tsx
function buildAgChartAxes(
  measures: ChartMapping[],
  buildingTimezone?: string,
): AgAxisOptions[];
```

**Parameters:**

- `measures`: Array of chart mapping configurations
- `buildingTimezone` (optional): Timezone for time axis formatting

**Returns:**

- Array of AG Charts axis options

## Constants

### nclarityTheme

**Location**: `packages/ui/charts/line.tsx`

AG Charts theme configuration for nClarity styling.

```tsx
const nclarityTheme: AgChartTheme = {
  baseTheme: "ag-default",
  params: {
    fontFamily: [{ googleFont: "Roboto" }, "sans-serif"],
    subtleTextColor: "rgba(0, 0, 0, 0.38)",
  },
};
```

**Usage:**

```tsx
<AgCharts
  options={{
    ...chartOptions,
    theme: nclarityTheme,
  }}
/>
```

### License Configuration

**Location**: `packages/ui/charts/line.tsx`

AG Charts Enterprise license setup.

```tsx
LicenseManager.setLicenseKey("your-license-key-here");
```

## Chart Hook Patterns

### Standard Chart Hook Structure

```tsx
function useChartName(
  measures: ChartMapping[],
  equipmentProfile?: EquipmentProfile,
) {
  // 1. Get time range from store
  const { startDate, endDate, bucket } = useTimeSelectorStore();
  const { equipmentId } = useParams<{ equipmentId: string }>();

  // 2. Filter measures for this chart
  const chartMeasures = measures.filter((m) => m.chart.includes("chartName"));

  // 3. Build and execute query
  const telemetryQuery = useQuery({
    queryKey: [
      "telemetry",
      "chartName",
      equipmentId,
      startDate.toString(),
      endDate.toString(),
    ],
    queryFn: () =>
      fetchTelemetryData(chartMeasures, equipmentId, startDate, endDate),
    enabled: startDate < endDate,
    refetchOnWindowFocus: false,
  });

  // 4. Transform data to chart options
  const chartOptions = useMemo(() => {
    return buildChartOptions(telemetryQuery.data, chartMeasures);
  }, [telemetryQuery.data, chartMeasures]);

  // 5. Return standardized interface
  return {
    chartOptions,
    isLoadingTelemetry: telemetryQuery.isLoading,
    startDate,
    endDate,
  };
}
```

### Required Hook Returns

```tsx
interface ChartHookReturn {
  chartOptions: AgChartOptions;
  isLoadingTelemetry: boolean;
  startDate: DateTime;
  endDate: DateTime;
}
```

## Performance Optimization

### Data Optimization

```tsx
// Limit data points for large datasets
function optimizeChartData(data: ChartData[], maxPoints = 1000): ChartData[] {
  if (data.length <= maxPoints) return data;

  const step = Math.ceil(data.length / maxPoints);
  return data.filter((_, index) => index % step === 0);
}

// Disable animations for large datasets
function getPerformanceOptions(dataLength: number): Partial<AgChartOptions> {
  return {
    animation: {
      enabled: dataLength < 500,
    },
    series: series.map((s) => ({
      ...s,
      marker: {
        enabled: dataLength < 100,
      },
    })),
  };
}
```

### Memoization Best Practices

```tsx
// ✅ Memoize chart options
const chartOptions = useMemo(() => {
  return buildChartOptions(data, measures);
}, [data, measures]);

// ✅ Memoize expensive calculations
const processedData = useMemo(() => {
  return transformTelemetryData(rawData);
}, [rawData]);

// ✅ Stable query keys
const queryKey = useMemo(
  () => [
    "telemetry",
    equipmentId,
    startDate.toISOString(),
    endDate.toISOString(),
  ],
  [equipmentId, startDate, endDate],
);
```

## Error Handling

### Chart Error Boundary

```tsx
interface ChartErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ChartErrorBoundary extends React.Component<
  React.PropsWithChildren<{}>,
  ChartErrorBoundaryState
> {
  constructor(props: React.PropsWithChildren<{}>) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ChartErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Chart error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-64 items-center justify-center rounded-md bg-gray-50">
          <div className="text-center">
            <p className="font-medium text-red-600">Chart failed to render</p>
            <p className="text-sm text-gray-600">{this.state.error?.message}</p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### Data Validation

```tsx
function validateChartData(data: unknown[]): ChartData[] {
  if (!Array.isArray(data)) {
    throw new Error("Chart data must be an array");
  }

  if (data.length === 0) {
    return [];
  }

  const firstRecord = data[0];
  if (!firstRecord || typeof firstRecord !== "object") {
    throw new Error("Chart data must contain objects");
  }

  if (!("_time" in firstRecord)) {
    throw new Error("Chart data must include _time column");
  }

  return data as ChartData[];
}
```

## Testing Utilities

### Mock Data Generators

```tsx
function generateMockChartData(count: number, measures: string[]): ChartData[] {
  return Array.from({ length: count }, (_, i) => {
    const data: ChartData = {
      _time: new Date(Date.now() + i * 60000), // 1 minute intervals
    };

    measures.forEach((measure) => {
      data[measure] = Math.random() * 100;
    });

    return data;
  });
}

function createMockChartOptions(data: ChartData[]): AgChartOptions {
  return {
    data,
    series: [
      {
        type: "line",
        xKey: "_time",
        yKey: "temperature",
        yName: "Temperature",
      },
    ],
  };
}
```

### Test Helpers

```tsx
function renderChartWithProviders(
  component: React.ReactElement,
  queryClient?: QueryClient,
) {
  const testQueryClient =
    queryClient ||
    new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

  return render(
    <QueryClientProvider client={testQueryClient}>
      {component}
    </QueryClientProvider>,
  );
}
```
