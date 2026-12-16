import { useQuery } from "@tanstack/react-query";

import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { VirtualPMService } from "../services/client";

export function useSnapshotFlags(snapshotId: string | undefined) {
  const query = useQuery({
    queryKey: VirtualPMQueryKeys.vpmFlags(snapshotId),
    queryFn: () => VirtualPMService.getFlags(snapshotId as string),
    enabled: Boolean(snapshotId),
  });

  return { ...query, data: query.data ?? [] };
}
