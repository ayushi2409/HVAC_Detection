# Chart Troubleshooting Guide

This guide helps diagnose and fix common issues with the AG Charts system.

## Common Issues

### 1. Table Overflow Problems

**Symptoms:**

- Table extends beyond screen width
- Horizontal scrolling affects entire page
- Table content is cut off

**Solutions:**

#### Parent Container Constraints

```tsx
// ✅ Correct: Constrain parent containers
<div className="w-full min-w-0 overflow-hidden">
  <LineChart options={chartOptions} />
</div>

// ❌ Incorrect: No overflow constraints
<div className="w-full">
  <LineChart options={chartOptions} />
</div>
```

#### Table Container Setup

```tsx
// ✅ Correct: Proper table container
<div className="max-h-80 w-full overflow-auto rounded-md border">
  <table className="w-max text-left text-sm">
    {/* table content */}
  </table>
</div>

// ❌ Incorrect: Missing overflow handling
<div className="max-h-80">
  <table className="w-full table-fixed">
    {/* table content */}
  </table>
</div>
```

#### Grid Layout Issues

```tsx
// ✅ Correct: Grid with proper constraints
<div className="grid min-w-0 grid-cols-[auto_1fr_auto] items-stretch gap-4">
  <button>Left</button>
  <div className="min-w-0 overflow-hidden">
    <Chart />
  </div>
  <button>Right</button>
</div>

// ❌ Incorrect: Grid without constraints
<div className="grid grid-cols-[auto_1fr_auto] gap-4">
  <button>Left</button>
  <div>
    <Chart />
  </div>
  <button>Right</button>
</div>
```

### 2. Chart Not Rendering

**Symptoms:**

- Blank chart area
- No error messages
- Loading state persists

**Diagnostic Steps:**

#### Check Data Structure

```tsx
// Verify data has required _time column
console.log("Chart data:", chartOptions.data);
console.log("First record:", chartOptions.data?.[0]);

// Expected structure:
// [{ _time: Date, measure1: number, measure2: number }, ...]
```

#### Validate AG Chart Options

```tsx
// Check AG Charts options
const validateAgChartOptions = (options: AgChartOptions) => {
  if (!options.data?.length) {
    console.error("No data provided");
    return false;
  }

  if (!options.series?.length) {
    console.error("No series configured");
    return false;
  }

  // Check if series keys exist in data
  options.series.forEach((series, index) => {
    if ("yKey" in series && !options.data[0].hasOwnProperty(series.yKey)) {
      console.error(`Series ${index} yKey '${series.yKey}' not found in data`);
    }
  });

  return true;
};
```

#### Check AG Charts License

```tsx
// Verify AG Charts Enterprise license is properly configured
import { LicenseManager } from "ag-charts-enterprise";

// License should be set in packages/ui/charts/line.tsx
// If charts don't render, check browser console for license errors
```

### 3. Performance Issues

**Symptoms:**

- Slow chart rendering
- Browser freezing
- Memory leaks

**Solutions:**

#### Data Optimization

```tsx
// ✅ Limit data points for large datasets
const optimizeDataForChart = (data: ChartData[], maxPoints = 1000) => {
  if (data.length <= maxPoints) return data;

  const step = Math.ceil(data.length / maxPoints);
  return data.filter((_, index) => index % step === 0);
};

// ✅ Use proper memoization
const chartOptions = useMemo(() => {
  return buildChartOptions(optimizedData, measures);
}, [optimizedData, measures]);
```

#### Query Optimization

```tsx
// ✅ Implement proper caching
const telemetryQuery = useQuery({
  queryKey: [
    "telemetry",
    equipmentId,
    startDate.toString(),
    endDate.toString(),
  ],
  queryFn: () => fetchTelemetryData(equipmentId, startDate, endDate),
  staleTime: 5 * 60 * 1000, // 5 minutes
  cacheTime: 10 * 60 * 1000, // 10 minutes
  keepPreviousData: true,
});

// ✅ Debounce rapid changes
const debouncedTimeRange = useDebounce({ startDate, endDate }, 300);
```

#### AG Charts Performance Settings

```tsx
// ✅ Optimize AG Charts for large datasets
const chartOptions: AgChartOptions = {
  data: optimizedData,
  series: [...],
  // Disable animations for large datasets
  animation: {
    enabled: data.length < 500
  },
  // Disable markers for dense data
  series: series.map(s => ({
    ...s,
    marker: {
      enabled: data.length < 100
    }
  }))
};
```

### 4. Data Loading Issues

**Symptoms:**

- Infinite loading states
- Failed data fetches
- Stale data

**Diagnostic Steps:**

#### Check Query Status

```tsx
const telemetryQuery = useQuery({
  queryKey: ["telemetry", equipmentId],
  queryFn: () => fetchTelemetryData(equipmentId),
  onError: (error) => {
    console.error("Query failed:", error);
  },
  onSuccess: (data) => {
    console.log("Query succeeded:", data);
  },
});

console.log("Query status:", {
  isLoading: telemetryQuery.isLoading,
  isError: telemetryQuery.isError,
  error: telemetryQuery.error,
  data: telemetryQuery.data,
});
```

#### Validate Query Keys

```tsx
// ✅ Ensure query keys are stable
const queryKey = useMemo(
  () => [
    "telemetry",
    equipmentId,
    startDate.toISOString(),
    endDate.toISOString(),
  ],
  [equipmentId, startDate, endDate],
);

// ❌ Avoid unstable query keys
const queryKey = [
  "telemetry",
  equipmentId,
  { startDate, endDate }, // Object reference changes on every render
];
```

### 5. Chart Styling Issues

**Symptoms:**

- Charts don't match design system
- Inconsistent colors
- Poor responsive behavior

**Solutions:**

#### Use Consistent Themes

```tsx
// ✅ Apply nClarity theme
const nclarityTheme: AgChartTheme = {
  baseTheme: "ag-default",
  params: {
    fontFamily: [{ googleFont: "Roboto" }, "sans-serif"],
    subtleTextColor: "rgba(0, 0, 0, 0.38)",
  },
};

<AgCharts
  options={{
    ...chartOptions,
    theme: nclarityTheme,
  }}
/>;
```

#### Implement Responsive Design

```tsx
// ✅ Responsive chart container
<div
  className={clsx(
    "flex w-full min-w-0 max-w-full flex-col gap-4 overflow-hidden",
    isFullScreen && "h-full",
  )}
>
  <AgCharts className="h-full w-full" options={chartOptions} />
</div>
```

### 6. Data Table Issues

**Symptoms:**

- Table not showing data
- Incorrect column headers
- Table overflow

**Solutions:**

#### Validate Table Data Extraction

```tsx
// Check if extractTableData is working correctly
const tableData = useMemo(() => {
  try {
    return extractTableData(chartOptions);
  } catch (error) {
    console.error("Table data extraction failed:", error);
    return [];
  }
}, [chartOptions]);

// Verify table data structure
console.log("Table data:", tableData);
console.log("Table columns:", Object.keys(tableData[0] || {}));
```

#### Fix Table Container Overflow

```tsx
// ✅ Proper table container setup
<div className="max-h-80 w-full overflow-auto rounded-md border">
  <table className="w-max text-left text-sm">
    <thead className="sticky top-0 z-10 bg-gray-100">
      <tr>
        <th className="whitespace-nowrap border-b px-2 py-2">Time</th>
        {columns.map((col) => (
          <th key={col} className="whitespace-nowrap border-b px-2 py-2">
            {col}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {data.map((row, i) => (
        <tr key={i} className="border-b">
          {columns.map((col) => (
            <td key={col} className="whitespace-nowrap px-4 py-1">
              {getCellValue(col, row)}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
</div>
```

## Debugging Tools

### 1. Chart Data Inspector

```tsx
// Add to development environment
const ChartDebugger = ({ options }: { options: AgChartOptions }) => {
  if (process.env.NODE_ENV !== "development") return null;

  return (
    <details className="mt-4 rounded bg-gray-100 p-4">
      <summary>Chart Debug Info</summary>
      <pre className="mt-2 overflow-auto text-xs">
        {JSON.stringify(
          {
            dataLength: options.data?.length,
            seriesCount: options.series?.length,
            firstRecord: options.data?.[0],
            seriesKeys: options.series?.map((s) =>
              "yKey" in s ? s.yKey : "unknown",
            ),
            hasTimeColumn: options.data?.[0]?.hasOwnProperty("_time"),
          },
          null,
          2,
        )}
      </pre>
    </details>
  );
};
```

### 2. Performance Monitor

```tsx
// Monitor chart render performance
const useChartPerformance = (chartOptions: AgChartOptions) => {
  useEffect(() => {
    const start = performance.now();

    return () => {
      const end = performance.now();
      console.log(`Chart render time: ${end - start}ms`);

      if (end - start > 1000) {
        console.warn(
          "Slow chart render detected. Consider optimizing data or disabling animations.",
        );
      }
    };
  }, [chartOptions]);
};
```

### 3. Query Debug Helper

```tsx
// Debug React Query issues
const useQueryDebugger = (queryKey: string[], enabled = false) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;

    const queryState = queryClient.getQueryState(queryKey);
    console.log(`Query ${queryKey.join(",")}:`, {
      status: queryState?.status,
      dataUpdatedAt: queryState?.dataUpdatedAt,
      error: queryState?.error,
      fetchStatus: queryState?.fetchStatus,
    });
  }, [queryKey, enabled, queryClient]);
};
```

## Prevention Strategies

### 1. Code Review Checklist

- [ ] Parent containers have `min-w-0` and `overflow-hidden`
- [ ] Table containers have proper `overflow-auto`
- [ ] Chart options are memoized
- [ ] Query keys are stable
- [ ] Loading and error states are handled
- [ ] Data structure includes `_time` column
- [ ] Performance considerations for large datasets
- [ ] AG Charts license is properly configured
- [ ] Theme is applied consistently

### 2. Testing Strategy

```tsx
// Test chart components
describe("Chart Component", () => {
  it("renders with valid data", () => {
    const mockData = [{ _time: new Date(), temperature: 72 }];
    render(<Chart data={mockData} />);
    // Test chart rendering
  });

  it("handles empty data", () => {
    render(<Chart data={[]} />);
    expect(screen.getByText("No data available")).toBeInTheDocument();
  });

  it("handles loading state", () => {
    render(<Chart isLoading={true} />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("validates chart options structure", () => {
    const options = buildChartOptions(mockData, mockMeasures);
    expect(options.data).toBeDefined();
    expect(options.series).toBeDefined();
    expect(options.data[0]).toHaveProperty("_time");
  });
});
```

### 3. Monitoring

```tsx
// Add error boundaries for charts
class ChartErrorBoundary extends React.Component {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Chart error:", error, errorInfo);
    // Report to error tracking service
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-64 items-center justify-center rounded-md bg-gray-50">
          <p className="text-red-600">Chart failed to render</p>
        </div>
      );
    }

    return this.props.children;
  }
}
```

## Getting Help

### 1. Log Analysis

When reporting issues, include:

- Browser console errors
- Network tab for failed requests
- React DevTools component state
- Chart options structure
- Data sample
- AG Charts license status

### 2. Reproduction Steps

Create minimal reproduction:

1. Isolate the problematic chart
2. Remove unnecessary features
3. Provide sample data
4. Document expected vs actual behavior
5. Include AG Charts version information

### 3. Performance Profiling

Use browser dev tools:

1. Performance tab for render timing
2. Memory tab for leak detection
3. Network tab for data fetching issues
4. React DevTools Profiler for component performance
5. AG Charts debug mode if available
