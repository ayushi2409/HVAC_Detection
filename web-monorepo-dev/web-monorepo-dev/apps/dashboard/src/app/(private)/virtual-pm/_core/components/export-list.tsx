"use client";

import { CheckboxField, IconButton, toast } from "@nclarity/ui";
import { TrashIcon } from "@heroicons/react/24/solid";
import { useMutation, useQuery } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";

import { useBuildingTimezone } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useBuildingTimezone";
import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { VirtualPMService } from "../services/client";
import { useInspectedEquipmentStore } from "../store/inspected-equipment";
import {
  resetExportList,
  setShowWarning,
  setSnapshotIds,
  useExportListStore,
} from "../store/use-export-list";
import { SnapshotListItem } from "../types";
import { PendingSnapshotsModal } from "./PendingSnapshotsModal";
import DeleteAllSnapshots from "./deleteAllSnapshots";
import { DeleteSnapShot } from "./deleteSnapShot";

export function ExportList() {
  const { inspectedEquipmentId } = useInspectedEquipmentStore();
  const params = useParams();
  const buildingId = params.buildingId as string;
  const toastId = useRef<string | number>("");

  const [removeItemId, setRemoveItemId] = useState("");
  const [isRemoveAll, setIsRemoveAll] = useState(false);
  const { exportId, snapshotIds, snapshotsForExport, showWarning } =
    useExportListStore();

  useQuery({
    queryFn: () =>
      VirtualPMService.getSnapshotExportList({ buildingId, exportId }),
    queryKey: VirtualPMQueryKeys.snapshotExportList(buildingId, exportId),
    onSuccess: (res) => {
      setSnapshotIds(res?.data?.snapshotIds);
    },
    enabled: !!exportId,
  });

  const { buildingTimezone } = useBuildingTimezone();

  const vpmPdfReportMutation = useMutation({
    mutationKey: ["vpm-pdf-report"],
    mutationFn: ({
      buildingId,
      exportRequestId,
    }: {
      buildingId: string;
      exportRequestId: string;
    }) =>
      VirtualPMService.getVpmPdfReportV2({
        buildingId: buildingId,
        exportRequestId: exportRequestId,
      }),
    onMutate: () => {
      toastId.current = toast.loading("Generating PDF Report");
    },
    onSuccess: () => {
      toast.success("PDF Report generated successfully", {
        id: toastId.current,
      });

      resetExportList();
    },
    onError: () => {
      toast.error("Failed to generate PDF Report", {
        id: toastId.current,
      });
    },
  });

  if (
    snapshotsForExport?.length === 0 ||
    !inspectedEquipmentId ||
    snapshotIds?.length === 0 ||
    !exportId
  ) {
    return null;
  }

  return (
    <div className="mt-2 space-y-4 rounded-lg border border-solid border-gray-200 bg-white p-4">
      <div className="w-full rounded-lg border border-solid border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center justify-between">
          <h3>Export Snapshots</h3>
          <div className="flex items-center gap-2">
            <IconButton
              variant="outlined"
              type="button"
              onClick={() =>
                vpmPdfReportMutation.mutate({
                  buildingId,
                  exportRequestId: exportId,
                })
              }
            >
              Export
            </IconButton>
            <IconButton
              variant="outlined"
              type="button"
              onClick={() => setIsRemoveAll(true)}
            >
              Remove all
            </IconButton>
          </div>
        </div>
        <DeleteAllSnapshots
          isOpen={isRemoveAll}
          onCancelProp={() => setIsRemoveAll(false)}
        />
        <DeleteSnapShot
          id={removeItemId}
          onCancelProp={() => setRemoveItemId("")}
        />

        <dl className="gap-4">
          {snapshotIds?.map((i) => {
            const item: SnapshotListItem | undefined = snapshotsForExport.find(
              (item) => item?.id === i,
            );

            if (!item) {
              return null;
            }

            return (
              <div
                key={item?.timestamp}
                className="mb-1 flex w-full justify-between pb-1"
              >
                <div className="flex items-center gap-2">
                  <CheckboxField
                    checked
                    name="checkbox"
                    label=""
                    onCheckedChange={() => setRemoveItemId(item?.id as string)}
                  />
                  <dt>{item?.equipmentName || "--"}</dt>
                </div>
                <div className="flex flex-shrink-0 items-center gap-4 text-right">
                  <dd className="whitespace-nowrap font-semibold">
                    {DateTime.fromISO(item?.timestamp as string, {
                      zone: "utc",
                    }).toBuildingTime(buildingTimezone as string)}
                  </dd>
                  <dd className="flex items-center gap-2 font-semibold">
                    {item?.intervalType}
                    <IconButton
                      variant="outlined"
                      aria-label="Delete snapshot"
                      type="button"
                      onClick={() => setRemoveItemId(item?.id as string)}
                    >
                      <TrashIcon className="h-6 w-6 text-gray-500 hover:text-red-500" />
                    </IconButton>
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>
      </div>
      <PendingSnapshotsModal
        isOpen={showWarning}
        onCancelProp={() => setShowWarning(false)}
      />
    </div>
  );
}
