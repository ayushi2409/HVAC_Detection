import { useQuery } from "@tanstack/react-query";

import { TelemetryService } from "./service";

export const getTelemetryDetailsQueryKey = (telemetryId: string) => [
  "telemetry",
  "details",
  telemetryId,
];

export function useGetTelemetryDetailsQuery(params: {
  telemetryId: string;
  timeReference: string;
}) {
  const query = useQuery({
    queryKey: getTelemetryDetailsQueryKey(params.telemetryId),
    queryFn: ({ signal }) =>
      TelemetryService.getTelemetryById(params, { signal }),
  });

  return query;
}
