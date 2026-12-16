"use client";

import { Button, Checkbox, toast } from "@nclarity/ui";
import { ExclamationTriangleIcon, XMarkIcon } from "@heroicons/react/24/solid";
import {
  Dialog as MuiDialog,
  DialogActions as MuiDialogActions,
  DialogContent as MuiDialogContent,
} from "@mui/material";
import React, { useState } from "react";

import useBulkDeleteDevices from "../hooks/useBulkDeleteDevices";
import { BulkDeleteDeviceResult } from "../services/client";
import { useBulkSelectStore } from "../store/bulkSelect";
import { DeviceTableData } from "./columns";

type BulkDeleteConfirmModalProps = {
  open: boolean;
  selectedRows: DeviceTableData[];
  onClose: () => void;
};

function groupNotDeletedByReason(
  notDeleted: BulkDeleteDeviceResult[],
  uuidToPulseId: Map<string, string>,
) {
  const label = (result: BulkDeleteDeviceResult) =>
    uuidToPulseId.get(result.deviceId) ?? result.deviceId;

  const equipmentAttached = notDeleted
    .filter((result) => result.reason === "Device has equipment attached")
    .map(label);
  const attachedDevices = notDeleted
    .filter((result) => result.reason === "Device has attached devices")
    .map(label);
  const other = notDeleted
    .filter(
      (result) =>
        result.reason !== "Device has equipment attached" &&
        result.reason !== "Device has attached devices",
    )
    .map(label);

  const lines: string[] = [];

  if (equipmentAttached.length > 0) {
    lines.push(`Equipment attached: ${equipmentAttached.join(", ")}`);
  }

  if (attachedDevices.length > 0) {
    lines.push(`Devices attached: ${attachedDevices.join(", ")}`);
  }

  if (other.length > 0) {
    lines.push(`Could not be deleted: ${other.join(", ")}`);
  }

  return lines.join("\n");
}

export function BulkDeleteConfirmModal({
  open,
  selectedRows,
  onClose,
}: BulkDeleteConfirmModalProps) {
  const [confirmChecked, setConfirmChecked] = useState(false);
  const gridApi = useBulkSelectStore((s) => s.gridApi);
  const bulkDeleteMutation = useBulkDeleteDevices();

  if (!open) {
    return null;
  }

  const ineligible = selectedRows.filter(
    (row) => Boolean(row.equipmentId) || (row.attachedDevices?.length ?? 0) > 0,
  );
  const eligible = selectedRows.filter((row) => !ineligible.includes(row));
  const isDeleteDisabled =
    !confirmChecked || eligible.length === 0 || bulkDeleteMutation.isLoading;

  const handleClose = () => {
    setConfirmChecked(false);
    onClose();
  };

  const handleDelete = () => {
    const uuidToPulseId = new Map(
      eligible.map((row) => [row.id, row.deviceId]),
    );

    bulkDeleteMutation.mutate(
      eligible.map((row) => row.id),
      {
        onSuccess: (data) => {
          const { deleted } = data.summary;
          const notDeleted = data.results.filter(
            (result) => result.status !== "deleted",
          );

          if (notDeleted.length === 0) {
            toast.success(
              `${deleted} device${
                deleted === 1 ? "" : "s"
              } deleted successfully`,
              { id: bulkDeleteMutation.toastId.current },
            );
          } else {
            toast.warning(
              `${deleted} deleted, ${notDeleted.length} could not be deleted`,
              {
                id: bulkDeleteMutation.toastId.current,
                description: groupNotDeletedByReason(notDeleted, uuidToPulseId),
              },
            );
          }

          gridApi?.refreshServerSide({ purge: true });
          gridApi?.deselectAll();
          handleClose();
        },
        onError: () => {
          toast.error("Unable to delete devices, please try again", {
            id: bulkDeleteMutation.toastId.current,
          });
        },
      },
    );
  };

  return (
    <MuiDialog open={open} onClose={handleClose}>
      <div className="relative">
        <button
          type="button"
          aria-label="Close"
          className="absolute right-4 top-4 border-none bg-transparent p-0"
          onClick={handleClose}
        >
          <XMarkIcon className="h-6 w-6 text-black/60" />
        </button>
        <MuiDialogContent>
          <div className="flex flex-col items-center gap-4 px-6 py-2 text-center">
            <ExclamationTriangleIcon className="h-16 w-16 text-red-600" />
            <h2 className="m-0 text-xl font-bold text-black/80">
              Are you sure you want to delete selected devices?
            </h2>
            <p className="m-0">This will result in ...</p>

            {ineligible.length > 0 ? (
              <p className="m-0 text-amber-600">
                {ineligible.length} selected device
                {ineligible.length === 1 ? "" : "s"} can not be deleted.
                <br />
                <span className="font-bold">Devices:</span>{" "}
                {ineligible.map((row) => row.deviceId).join(", ")}
              </p>
            ) : null}

            <p className="m-0">
              Devices to be deleted:
              <br />
              {eligible.map((row) => row.deviceId).join(", ")}
            </p>

            <p className="m-0">Check the box below to continue</p>
            <div className="flex items-center gap-2">
              <Checkbox
                id="confirm-delete-checkbox"
                className="border-gray-400 data-[state=checked]:bg-gray-600 data-[state=checked]:text-white"
                checked={confirmChecked}
                onCheckedChange={(checked: boolean | "indeterminate") =>
                  setConfirmChecked(checked === true)
                }
              />
              <label htmlFor="confirm-delete-checkbox">Confirm Delete</label>
            </div>
          </div>
        </MuiDialogContent>
        <hr className="m-0 border-gray-200" />
        <MuiDialogActions>
          <Button
            variant="outlined"
            className="border-none bg-transparent text-black/80 data-[hover]:bg-transparent"
            onClick={handleClose}
          >
            Keep Devices
          </Button>
          <Button
            disabled={isDeleteDisabled}
            className="border-red-600 bg-red-600 text-white data-[hover]:bg-red-800"
            onClick={handleDelete}
          >
            {bulkDeleteMutation.isLoading
              ? "Deleting..."
              : `Delete ${eligible.length} Devices`}
          </Button>
        </MuiDialogActions>
      </div>
    </MuiDialog>
  );
}
