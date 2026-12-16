"use client";

import { Donut, DonutChartOptions } from "@nclarity/ui";

import Loader from "@/components/loader/Loader";
import { SeveritySummary } from "@/core/services/alerts.service";
import { useEquipmentStatus } from "../hooks/useEquipmentStatus";

export function EquipmentStatusCard(props: {
  severitySummary: SeveritySummary;
}) {
  const { severitySummary } = props;
  const { severitySummaryQuery, options } = useEquipmentStatus({
    initialSeveritySummary: severitySummary,
  });

  if (severitySummaryQuery.isLoading && !severitySummaryQuery.isSuccess) {
    return <Loader />;
  }

  if (!severitySummaryQuery.data) {
    return <div>No data</div>;
  }

  return <Donut options={options as DonutChartOptions} />;
}
