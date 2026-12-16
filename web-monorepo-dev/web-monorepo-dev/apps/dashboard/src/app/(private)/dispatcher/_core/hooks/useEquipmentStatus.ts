import { RuleBasedCondition } from "@nclarityai/contracts";
import { useMemo } from "react";

import { useGetSeveritySummaryForCorporateQuery } from "@/core/queries/alerts.queries";
import { SeveritySummary } from "@/core/services/alerts.service";

export const severityColors: Record<RuleBasedCondition, string> = {
  Stable: "#A2B86C",
  General: "#EBC844",
  Moderate: "#F16C20",
  Critical: "#C02E1D",
  Reviewed: "#2E9BBC",
};

export type DonutChartItem = {
  alertSeverity: string;
  countOfPulseIds: string;
};

export function useEquipmentStatus(props: {
  initialSeveritySummary?: SeveritySummary;
}) {
  const severitySummaryQuery = useGetSeveritySummaryForCorporateQuery({
    initialData: props.initialSeveritySummary,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  const colors = useMemo(() => {
    return severitySummaryQuery.data?.summary.map(
      (i) => severityColors[i.alertSeverity],
    );
  }, [severitySummaryQuery]);

  const options = {
    data: severitySummaryQuery.data?.summary,
    series: [
      {
        type: "donut",
        calloutLabelKey: "alertSeverity",
        angleKey: "countOfPulseIds",
        fills: colors,
        outerRadiusRatio: 1,
        innerRadiusRatio: 0.8,
      },
    ],
    legend: {
      position: "right",
      item: {
        label: {
          formatter: ({ datum }: { datum: DonutChartItem }) => {
            return `${datum?.alertSeverity} (${datum?.countOfPulseIds})`;
          },
        },
      },
    },
  };

  return {
    severitySummaryQuery,
    options,
  };
}
