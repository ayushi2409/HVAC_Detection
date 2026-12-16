"use client";

import { Button, Checkbox, TextButton } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { ChevronDownIcon } from "@heroicons/react/24/solid";
import { useQuery } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { useUpdateExportSnapshotsMutation } from "../hooks/useUpdateExportSnapshotsMutation";
import { useVpmPdfReportMutation } from "../hooks/useVpmPdfReportMutation";
import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { useActiveSession } from "../queries/useActiveSession";
import { VirtualPMService } from "../services/client";
import { setSnapshotIds, useExportListStore } from "../store/use-export-list";
import { SnapshotListItem } from "../types";
import DeleteAllSnapshots from "./deleteAllSnapshots";
import { DeleteSnapShot } from "./deleteSnapShot";

export function ExportReport() {
  const params = useParams();
  const buildingId = params.buildingId as string;

  const { data: activeSession } = useActiveSession(buildingId);
  const [removeItemId, setRemoveItemId] = useState("");
  const [isRemoveAll, setIsRemoveAll] = useState(false);
  const { exportId, snapshotIds, snapshotsForExport } = useExportListStore();
  const [open, setOpen] = useState(false);

  useQuery({
    queryFn: () =>
      VirtualPMService.getSnapshotExportList({ buildingId, exportId }),
    queryKey: VirtualPMQueryKeys.snapshotExportList(buildingId, exportId),
    onSuccess: (res) => {
      setSnapshotIds(res?.data?.snapshotIds);
    },
    enabled: !!exportId,
  });

  const updateSnapshotIdsMutation = useUpdateExportSnapshotsMutation(
    buildingId,
    exportId,
  );

  const vpmPdfReportMutation = useVpmPdfReportMutation(() => setOpen(false));

  useEffect(() => {
    return () => {
      setRemoveItemId("");
      setIsRemoveAll(false);
    };
  }, []);

  if (activeSession) {
    return null;
  }

  const hasSnapshots = snapshotIds?.length > 0;
  const allSelected =
    snapshotsForExport.length > 0 &&
    snapshotsForExport.every((item) => snapshotIds.includes(item.id));

  const equipments = snapshotsForExport.reduce<
    Record<string, SnapshotListItem[]>
  >((acc, item) => {
    const key = item.equipmentName || "Other";

    if (!acc[key]) {
      acc[key] = [];
    }

    acc[key].push(item);

    return acc;
  }, {});

  const handleSelectAll = () => {
    if (allSelected) {
      setIsRemoveAll(true);
    } else {
      const allIds = snapshotsForExport.map((i) => i.id);

      updateSnapshotIdsMutation.mutate({
        buildingId,
        exportRequestId: exportId,
        snapshotIds: allIds,
      });
    }
  };

  return (
    <div className="flex items-center">
      <DeleteSnapShot
        id={removeItemId}
        onCancelProp={() => setRemoveItemId("")}
      />
      <DeleteAllSnapshots
        isOpen={isRemoveAll}
        onCancelProp={() => setIsRemoveAll(false)}
      />

      <DropdownMenu
        open={open}
        onOpenChange={(newOpen) => {
          if (!newOpen && (removeItemId !== "" || isRemoveAll)) {
            return;
          }
          setOpen(newOpen);
        }}
      >
        <DropdownMenuTrigger asChild>
          <Button size="medium" className="h-10">
            {hasSnapshots
              ? `Export ${snapshotIds.length} Report${
                  snapshotIds.length > 1 ? "s" : ""
                }`
              : "Export Reports"}
            <ChevronDownIcon
              className={`h-5 w-5 transition-transform duration-200 ${
                open ? "rotate-180" : ""
              }`}
            />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          sideOffset={8}
          className="max-h-[530px] w-[400px] origin-top-right rounded-2xl border border-gray-100 bg-white p-0 shadow-[0_20px_50px_rgba(0,0,0,0.15)] transition-all duration-200 ease-out data-[state=closed]:-translate-y-2 data-[state=open]:translate-y-0 data-[state=closed]:scale-95 data-[state=open]:scale-100 data-[state=closed]:opacity-0 data-[state=open]:opacity-100"
        >
          <div className=" border-0 border-b-2 border-solid border-gray-100 p-4 ">
            <h3 className="text-normal m-0 p-0 font-bold">Export Reports</h3>
          </div>

          <div className="max-h-[400px] overflow-y-auto px-4">
            {Object.entries(equipments).length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500">
                No reports selected for export.
              </p>
            ) : (
              Object.entries(equipments).map(
                ([equipmentName, items], index) => (
                  <div
                    key={equipmentName}
                    className={index !== 0 ? "mt-6" : ""}
                  >
                    <h4 className="m-0 p-0 py-2 text-base font-bold">
                      {equipmentName}
                    </h4>
                    <div className="flex flex-col gap-1">
                      {items?.map((item) => (
                        <div key={item.id} className="flex items-center gap-3">
                          <Checkbox
                            checked={snapshotIds.includes(item.id)}
                            onCheckedChange={() => {
                              if (snapshotIds.includes(item.id)) {
                                setRemoveItemId(item.id);
                              } else {
                                updateSnapshotIdsMutation.mutate({
                                  buildingId,
                                  exportRequestId: exportId,
                                  snapshotIds: [...snapshotIds, item.id],
                                });
                              }
                            }}
                          />
                          <span className="text-base font-medium">
                            {DateTime.fromISO(item?.timestamp as string, {
                              zone: "utc",
                            }).toFormat("ccc, LLL d, yyyy, h:mm a")}
                          </span>
                        </div>
                      ))}
                    </div>
                    {index !== Object.entries(equipments).length - 1 ? (
                      <DropdownMenuSeparator className="mt-6 h-px bg-gray-100" />
                    ) : null}
                  </div>
                ),
              )
            )}
          </div>

          <div className="flex items-center justify-between border-t border-gray-100 p-6">
            <TextButton
              variant="outlined"
              className="border-transparent bg-transparent"
              onClick={handleSelectAll}
            >
              {allSelected ? "Deselect all" : "Select all"}
            </TextButton>
            <Button
              disabled={!hasSnapshots}
              onClick={() =>
                vpmPdfReportMutation.mutate({
                  buildingId,
                  exportRequestId: exportId,
                })
              }
            >
              Export Selected
            </Button>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
