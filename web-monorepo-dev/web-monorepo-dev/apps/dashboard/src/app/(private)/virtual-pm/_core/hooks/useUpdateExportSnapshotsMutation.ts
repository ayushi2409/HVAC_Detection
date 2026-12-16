import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { VirtualPMService } from "../services/client";
import { setSnapshotIds } from "../store/use-export-list";

export function useUpdateExportSnapshotsMutation(
  buildingId: string,
  exportId: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: {
      buildingId: string;
      exportRequestId: string;
      snapshotIds: string[];
    }) => VirtualPMService.upsertExportRequest(params),
    onSuccess: (_, variables) => {
      setSnapshotIds(variables.snapshotIds);
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.snapshotExportList(buildingId, exportId),
      });
    },
    onError: () => {
      toast.error("Unable to update snapshots, please try again");
    },
  });
}
