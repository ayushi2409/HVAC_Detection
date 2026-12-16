/* eslint-disable import/no-unresolved */

import { Button, CheckboxField, IconButton, toast } from "@nclarity/ui";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { SnapshotEmptyState } from "@/app/(private)/virtual-pm/_core/components/snapshot-empty";
import { SnapShotDisplayLoading } from "@/app/(private)/virtual-pm/_core/components/snapshot-loading";
import { VirtualPMQueryKeys } from "@/app/(private)/virtual-pm/_core/queries/queryKeys";
import { setSelectedSnapshotId } from "@/app/(private)/virtual-pm/_core/store/selected-snapshot";
import { useSnapshotExport } from "../hooks/useSnapshotExport";
import { useActiveSession } from "../queries/useActiveSession";
import { GetEquipmentSnapshot, VirtualPMService } from "../services/client";
import { useDateRangeStore } from "../store/date-range";
import {
  setSelectedSnapshot,
  useInspectedEquipmentStore,
} from "../store/inspected-equipment";
import { useExportListStore } from "../store/use-export-list";
import { useSidebarState } from "../store/use-sidebar-state";
import { useVpmSessionStore } from "../store/vpm-session-store";
import { ChangeSnapshotModal } from "./change-snapshot-modal";
import { SnapshotTelemetryDisplay } from "./telemetry-readings";

export function SnapshotWrapper() {
  const params = useParams<{ buildingId: string }>();
  const { buildingId } = params;

  const { inspectedEquipmentId, selectedSnapshot, vpmType } =
    useInspectedEquipmentStore();

  const { data: activeSession } = useActiveSession(buildingId);
  const { toggleSnapshotSelection, selectedSnapshots } = useVpmSessionStore();
  const { backToList } = useSidebarState();
  const queryClient = useQueryClient();

  const { from, to } = useDateRangeStore();
  const snapshotQuery = useQuery({
    queryKey: VirtualPMQueryKeys.snapshotsByRange(
      from,
      to,
      inspectedEquipmentId as string,
      vpmType,
    ),
    queryFn: () =>
      VirtualPMService.getSnapshotByEquipmentId({
        equipmentId: inspectedEquipmentId as string,
        vpmType,
        startDate: from.toISOString(),
        endDate: to.toISOString(),
      }),
    enabled: !!inspectedEquipmentId && !!vpmType,
  });

  const { snapshotsForExport } = useExportListStore();

  // When the user hasn't explicitly navigated (selectedSnapshot < 0), fall back
  // to the In Use snapshot for this equipment, else to the latest (index 0).
  const inUseSnapshotId = selectedSnapshots.find(
    (s) => s.equipmentId === inspectedEquipmentId,
  )?.vpmSnapshotId;
  const inUseIndex = inUseSnapshotId
    ? snapshotQuery.data?.findIndex((s) => s.id === inUseSnapshotId) ?? -1
    : -1;

  let displayIndex = 0;

  if (selectedSnapshot >= 0) {
    displayIndex = selectedSnapshot;
  } else if (inUseIndex >= 0) {
    displayIndex = inUseIndex;
  }

  const { toggleExportSelection } = useSnapshotExport(
    () => {},
    undefined,
    snapshotQuery.data ? snapshotQuery.data[displayIndex] : undefined,
  );

  const handleChange = (type: "prev" | "next") => {
    const total = snapshotQuery.data?.length ?? 0;

    if (type === "prev") {
      setSelectedSnapshot(Math.min(displayIndex + 1, total - 1));
    } else {
      setSelectedSnapshot(Math.max(displayIndex - 1, 0));
    }
  };

  const snapshotData: GetEquipmentSnapshot | undefined = snapshotQuery.data
    ? snapshotQuery.data[displayIndex]
    : undefined;

  useEffect(() => {
    setSelectedSnapshotId(snapshotData?.id ?? undefined);
  }, [snapshotData?.id]);

  const isAddedToExport = snapshotsForExport?.some(
    (i) => i.id === snapshotData?.id,
  );

  const isSelectedForVpmSession = selectedSnapshots.some(
    (s) =>
      s.equipmentId === inspectedEquipmentId &&
      s.vpmSnapshotId === snapshotData?.id,
  );

  const hasOtherSnapshotSelected = selectedSnapshots.some(
    (s) =>
      s.equipmentId === inspectedEquipmentId &&
      s.vpmSnapshotId !== snapshotData?.id,
  );

  let snapshotButtonLabel = "Use This Snapshot";

  if (hasOtherSnapshotSelected) {
    snapshotButtonLabel = "Use This Snapshot Instead";
  }

  const [isChangeModalOpen, setIsChangeModalOpen] = useState(false);
  const [isDeletingRepair, setIsDeletingRepair] = useState(false);

  const handleSnapshotButtonClick = () => {
    if (!snapshotData?.id || !inspectedEquipmentId) return;

    if (hasOtherSnapshotSelected) {
      setIsChangeModalOpen(true);

      return;
    }

    toggleSnapshotSelection({
      equipmentId: inspectedEquipmentId,
      vpmSnapshotId: snapshotData.id,
    });
  };

  const handleConfirmChange = async () => {
    if (!snapshotData?.id || !inspectedEquipmentId || !activeSession) return;

    setIsDeletingRepair(true);
    try {
      await VirtualPMService.deleteRepair(
        activeSession.id,
        inspectedEquipmentId,
      );
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.repairs(activeSession.id),
      });
    } catch {
      // repair may not exist or may be published — proceed regardless
    }

    try {
      const tasks = await queryClient.fetchQuery({
        queryKey: VirtualPMQueryKeys.tasks(
          activeSession.id,
          inspectedEquipmentId,
        ),
        queryFn: () =>
          VirtualPMService.getTasks(activeSession.id, inspectedEquipmentId),
      });
      const completedTasks = tasks.filter((t) => t.isCompleted);

      if (completedTasks.length > 0) {
        await Promise.all(
          completedTasks.map((t) =>
            VirtualPMService.reopenTask(activeSession.id, t.id),
          ),
        );
        queryClient.invalidateQueries({
          queryKey: VirtualPMQueryKeys.tasks(
            activeSession.id,
            inspectedEquipmentId,
          ),
        });
        queryClient.invalidateQueries({
          queryKey: VirtualPMQueryKeys.session(activeSession.id),
        });
      }
    } catch {
      toast.error("Failed to reset tasks. Please try again.");
      setIsDeletingRepair(false);

      return;
    } finally {
      setIsDeletingRepair(false);
    }

    toggleSnapshotSelection({
      equipmentId: inspectedEquipmentId,
      vpmSnapshotId: snapshotData.id,
    });
    backToList();
    setIsChangeModalOpen(false);
  };

  if (snapshotQuery.isLoading) {
    return <SnapShotDisplayLoading />;
  }

  return (
    <div className="flex h-[calc(100vh-180px)] flex-col overflow-hidden rounded-xl bg-white shadow-sm">
      <div className="flex shrink-0 flex-row items-center justify-between gap-6 border-0 border-b border-solid border-gray-100 px-6 py-4">
        <h3 className="m-0 text-lg font-bold text-gray-900">
          Peak Load Snapshot
        </h3>
        <div className="flex items-center gap-4">
          {snapshotData?.id && activeSession && isSelectedForVpmSession ? (
            <span className="cursor-default text-sm font-semibold text-[#6B3399]">
              In Use
            </span>
          ) : null}
          {snapshotData?.id && activeSession && !isSelectedForVpmSession ? (
            <Button
              variant="filled"
              size="small"
              onClick={handleSnapshotButtonClick}
            >
              {snapshotButtonLabel}
            </Button>
          ) : null}
          {snapshotData?.id && !activeSession ? (
            <CheckboxField
              name="selectionForExport"
              className="text-sm font-medium text-gray-700"
              checked={isAddedToExport}
              label="Mark for export"
              onCheckedChange={(e: boolean) => toggleExportSelection(e)}
            />
          ) : null}
          {snapshotData ? (
            <div className="flex items-center gap-2 rounded-lg border border-solid border-gray-300 bg-white px-2 py-1 shadow-sm">
              <IconButton
                variant="outlined"
                className="h-6 w-6 bg-transparent"
                disabled={
                  displayIndex === (snapshotQuery.data?.length ?? 0) - 1
                }
                onClick={() => handleChange("prev")}
              >
                <ChevronLeftIcon className="h-4 w-4 text-gray-600" />
              </IconButton>
              <span className="text-sm font-bold text-gray-900">
                {(snapshotQuery.data?.length ?? 0) - displayIndex}/
                {snapshotQuery.data?.length} snapshots
              </span>
              <IconButton
                variant="outlined"
                className="h-6 w-6 bg-transparent"
                disabled={displayIndex === 0}
                onClick={() => handleChange("next")}
              >
                <ChevronRightIcon className="h-4 w-4 text-gray-600" />
              </IconButton>
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-y-auto px-6 py-6 md:flex-row">
        {snapshotData ? (
          <SnapshotTelemetryDisplay
            key={snapshotData.id}
            snapshotData={snapshotData}
          />
        ) : (
          <div className="w-full">
            <SnapshotEmptyState />
          </div>
        )}
      </div>

      <ChangeSnapshotModal
        isOpen={isChangeModalOpen}
        isLoading={isDeletingRepair}
        onClose={() => setIsChangeModalOpen(false)}
        onConfirm={handleConfirmChange}
      />
    </div>
  );
}
