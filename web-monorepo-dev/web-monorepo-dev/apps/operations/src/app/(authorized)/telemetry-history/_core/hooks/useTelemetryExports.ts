import { useQuery } from "@tanstack/react-query";

import { TelemetryHistoryService } from "../../../../../features/telemetry-history/services";

export function useTelemetryExports() {
  const telemetryExportsQuery = useQuery({
    queryFn: TelemetryHistoryService.getTelemetryExports,
    queryKey: ["telemetry-exports", "list"],
  });

  return {
    telemetryExportsQuery,
  };
}
