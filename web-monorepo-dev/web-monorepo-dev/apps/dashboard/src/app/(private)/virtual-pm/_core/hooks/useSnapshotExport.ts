import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";
import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { GetEquipmentSnapshot, VirtualPMService } from "../services/client";
import { useInspectedEquipmentStore } from "../store/inspected-equipment";
import {
  resetExportList,
  setExportId,
  useExportListStore,
} from "../store/use-export-list";
import { SnapshotListItem } from "../types";

/**
 * Manages snapshot export operations.
 *
 * Provides mutations and helpers for:
 * - selecting snapshots for export
 * - removing individual snapshots
 * - clearing the entire export request
 *
 * This hook also synchronizes local export state,
 * handles optimistic cache updates, invalidates related queries,
 * and displays user feedback through toast notifications.
 */

export function useSnapshotExport(
  onCancelProp: () => void,
  id?: string,
  snapshotData?: GetEquipmentSnapshot | undefined,
) {
  const queryClient = useQueryClient();
  const params = useParams();
  const buildingId = params.buildingId as string;
  const { inspectedEquipmentId } = useInspectedEquipmentStore();

  const equipmentQuery = useGetEquipmentByIdQuery(inspectedEquipmentId!, {
    enabled: !!inspectedEquipmentId,
  });

  const {
    exportId: exportRequestId,
    snapshotIds,
    snapshotsForExport,
  } = useExportListStore();

  const currentIds = Array.isArray(snapshotIds) ? [...snapshotIds] : undefined;

  const updatedIds = currentIds?.filter((snapshotId) => snapshotId !== id);

  /**
   * Synchronizes the current export snapshot selection with the backend.
   *
   * If snapshot IDs are provided, the export request is updated.
   * If the selection becomes empty, the export request is removed entirely.
   *
   * Includes optimistic cache updates for a smoother UI experience.
   */

  const toggleSnapshots = useMutation({
    mutationKey: VirtualPMQueryKeys.addSnapshot(
      buildingId as string,
      exportRequestId,
    ),
    mutationFn: async (params: {
      snapshotIds: string[];
      exportRequestId: string;
      buildingId: string;
    }) => {
      if (params.snapshotIds.length > 0) {
        return VirtualPMService.upsertExportRequest({
          buildingId: params.buildingId,
          snapshotIds: params.snapshotIds,
          exportRequestId: params.exportRequestId,
        });
      } else {
        return VirtualPMService.removeAllSnapshots({
          buildingId: params.buildingId,
          exportRequestId: params.exportRequestId,
        });
      }
    },
    onMutate: async ({ snapshotIds, exportRequestId }) => {
      await queryClient.cancelQueries({
        queryKey: VirtualPMQueryKeys.snapshotExportList(
          buildingId,
          exportRequestId,
        ),
      });

      const previousSnapshots = queryClient.getQueryData(
        VirtualPMQueryKeys.snapshotExportList(buildingId, exportRequestId),
      );

      queryClient.setQueryData(
        VirtualPMQueryKeys.snapshotExportList(buildingId, exportRequestId),
        { data: { snapshotIds } },
      );

      return { previousSnapshots };
    },
    onError: (err, variables, context) => {
      if (context?.previousSnapshots) {
        queryClient.setQueryData(
          VirtualPMQueryKeys.snapshotExportList(buildingId, exportRequestId),
          context.previousSnapshots,
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.snapshotExportList(
          buildingId,
          exportRequestId,
        ),
      });
    },
  });

  /**
   * Adds or removes the current snapshot from the export selection.
   *
   * Updates local export state immediately,
   * creates an export request ID when needed,
   * attaches snapshot metadata for export rendering,
   * and synchronizes the updated selection with the backend.
   */
  const toggleExportSelection = async (selected: boolean) => {
    if (!snapshotData?.id) return;

    const currentExportId =
      exportRequestId || Math.random().toString(36).slice(2, 18);
    const equipmentInfo = equipmentQuery.data;
    const equipmentName = (equipmentInfo?.profile?.data?.equipmentInfo?.System
      ?.Name || equipmentInfo?.pulseId) as string;

    const newSnapshotItem = {
      ...snapshotData,
      equipmentName,
    } as SnapshotListItem;

    const updatedMetadata = selected
      ? [...snapshotsForExport, newSnapshotItem]
      : snapshotsForExport.filter((i) => i.id !== snapshotData.id);

    const updatedIds = selected
      ? [...new Set([...(snapshotIds || []), snapshotData.id])]
      : snapshotIds.filter((id) => id !== snapshotData.id);

    useExportListStore.setState({
      snapshotIds: updatedIds,
      snapshotsForExport: updatedMetadata,
      exportId: exportRequestId || currentExportId,
    });

    if (!exportRequestId) {
      setExportId(currentExportId);
    }

    await toggleSnapshots.mutateAsync({
      buildingId,
      snapshotIds: updatedIds,
      exportRequestId: currentExportId,
    });
  };

  /**
   * Removes all snapshots from the current export request.
   *
   * Clears the local export store,
   * removes the export request from the backend,
   * invalidates related queries,
   * and provides success/error feedback to the user.
   */
  const removeAllMutation = useMutation({
    mutationKey: VirtualPMQueryKeys.removeAll(buildingId, exportRequestId),
    mutationFn: async () => {
      if (!buildingId || !exportRequestId) {
        throw new Error("Missing buildingId or exportId");
      }
      resetExportList();

      return await VirtualPMService.removeAllSnapshots({
        buildingId,
        exportRequestId,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.snapshotExportList(
          buildingId as string,
          exportRequestId,
        ),
      });
    },
    onSuccess: () => {
      toast.success("All Snapshots removed successfully");
      onCancelProp();
    },
    onError: () => {
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.snapshotExportList(
          buildingId,
          exportRequestId,
        ),
      });
      toast.error("Unable to remove Snapshots, please try again");
    },
  });

  /**
   * Removes a single snapshot from the export request.
   *
   * Updates local export state immediately and synchronizes
   * the remaining snapshot selection with the backend.
   *
   * If the removed snapshot is the last selected item,
   * the entire export request is deleted automatically.
   */
  const removeMutation = useMutation({
    mutationKey: VirtualPMQueryKeys.removeSnapshot(
      buildingId as string,
      id || "",
    ),
    mutationFn: async () => {
      if (!buildingId || !exportRequestId) {
        throw new Error("Missing buildingId or exportRequestId");
      }

      useExportListStore.setState({
        snapshotIds: updatedIds ?? [],
        snapshotsForExport:
          useExportListStore
            .getState()
            .snapshotsForExport?.filter((item) => item.id !== id) ?? [],
      });

      if (updatedIds?.length === 0) {
        return await VirtualPMService.removeAllSnapshots({
          buildingId: buildingId as string,
          exportRequestId,
        });
      }

      return await VirtualPMService.upsertExportRequest({
        buildingId: buildingId as string,
        exportRequestId,
        snapshotIds: updatedIds ?? [],
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.snapshotExportList(
          buildingId as string,
          exportRequestId,
        ),
      });
    },
    onSuccess: () => {
      toast.success("Snapshot removed successfully");
      onCancelProp();
    },
    onError: () => {
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.snapshotExportList(
          buildingId as string,
          exportRequestId,
        ),
      });
      toast.error("Unable to remove Snapshot, please try again");
    },
  });

  return {
    removeAllMutation,
    removeMutation,
    toggleSnapshots,
    toggleExportSelection,
  };
}
