import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { VirtualPMService } from "../services/client";
import { useSidebarState } from "../store/use-sidebar-state";
import type {
  CreateRepairPayload,
  UpdateRepairPayload,
} from "../types/vpm-session";

export function useRepairMutations(sessionId: string) {
  const queryClient = useQueryClient();
  const backToList = useSidebarState((s) => s.backToList);

  const invalidateRepairs = () =>
    queryClient.invalidateQueries({
      queryKey: VirtualPMQueryKeys.repairs(sessionId),
    });

  const createRepair = useMutation({
    mutationFn: (payload: CreateRepairPayload) =>
      VirtualPMService.createRepair(sessionId, payload),
    onSuccess: () => {
      toast.success("Repair created");
      invalidateRepairs();
    },
    onError: () => {
      toast.error("Failed to create repair");
    },
  });

  const deleteRepair = useMutation({
    mutationFn: (equipmentId: string) =>
      VirtualPMService.deleteRepair(sessionId, equipmentId),
    onMutate: () => {
      backToList();
    },
    onSuccess: () => {
      toast.success("Repair deleted");
      invalidateRepairs();
    },
    onError: () => {
      toast.error("Failed to delete repair");
    },
  });

  const updateRepair = useMutation({
    mutationFn: ({
      repairId,
      payload,
    }: {
      repairId: string;
      payload: UpdateRepairPayload;
    }) => VirtualPMService.updateRepair(sessionId, repairId, payload),
    onSuccess: (_, { repairId }) => {
      toast.success("Repair updated");
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.repairs(sessionId),
      });
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.repair(sessionId, repairId),
      });
    },
    onError: () => {
      toast.error("Failed to update repair");
    },
  });

  return { createRepair, updateRepair, deleteRepair };
}
