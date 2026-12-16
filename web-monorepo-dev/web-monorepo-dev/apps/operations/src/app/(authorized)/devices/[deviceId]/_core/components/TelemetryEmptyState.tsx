import { ChartBarIcon, TableCellsIcon } from "@heroicons/react/24/outline";

type TelemetryEmptyStateProps = {
  view: "chart" | "table";
};

export function TelemetryEmptyState({ view }: TelemetryEmptyStateProps) {
  const Icon = view === "chart" ? ChartBarIcon : TableCellsIcon;

  return (
    <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-gray-300 bg-gray-50/50">
      <Icon className="h-10 w-10 text-gray-300" />
      <div className="flex flex-col items-center gap-1">
        <p className="text-sm font-medium text-gray-700">No signals selected</p>
        <p className="text-sm text-gray-500">
          Select measures from the left panel to display the{" "}
          {view === "chart" ? "chart" : "table"}.
        </p>
      </div>
    </div>
  );
}
