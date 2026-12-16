import { AgChartOptions } from "ag-charts-enterprise";
import { AgCharts } from "ag-charts-react";

export type DonutChartOptions = AgChartOptions;

export function Donut({ options }: { options: DonutChartOptions }) {
  return <AgCharts options={options} />;
}
