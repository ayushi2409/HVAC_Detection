import * as Progress from "@radix-ui/react-progress";
import clsx from "clsx";

type Severity = "Stable" | "Reviewed" | "Moderate" | "General" | "Critical";

interface Severities {
  severity: Severity;
  count: number;
}

interface StatusBarProps {
  data: Severities[];
}

const severityColors: Record<Severity, string> = {
  Stable: "bg-stable",
  Moderate: "bg-moderate",
  Reviewed: "bg-reviewed",
  Critical: "bg-critical",
  General: "bg-general",
};

export function StatusBar({ data }: StatusBarProps) {
  const total: number = data?.reduce(
    (sum: number, item: Severities) => sum + item.count,
    0,
  );

  return (
    <Progress.Root className="relative flex h-4 w-full overflow-hidden rounded-md border bg-gray-200">
      {data && data.length > 0 ? (
        data.map((item: Severities, index: number) => {
          const widthPercentage: number =
            total > 0 ? (item.count / total) * 100 : 0;

          return (
            <Progress.Indicator
              key={index}
              className={clsx("h-full", severityColors[item.severity])}
              style={{ width: `${widthPercentage}%` }}
            />
          );
        })
      ) : (
        <Progress.Indicator
          className={clsx("h-full w-full", severityColors.Stable)}
        />
      )}
    </Progress.Root>
  );
}
