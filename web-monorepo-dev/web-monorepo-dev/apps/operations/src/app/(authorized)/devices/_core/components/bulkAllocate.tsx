"use client";

import useBulkMoveDevices from "../hooks/useBulkMoveDevices";
import { useBulkSelectStore } from "../store/bulkSelect";
import { AllocateDevicesModal } from "./AllocateDevicesModal";

type BulkAllocateDevicesProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function BulkAllocateDevices({
  open,
  onOpenChange,
}: BulkAllocateDevicesProps) {
  const selectedRows = useBulkSelectStore((s) => s.selectedRows);
  const { confirmMove, isConfirmLoading } = useBulkMoveDevices();

  const handleConfirm = async (
    readyDeviceIds: string[],
    corporateId: number,
  ) => {
    await confirmMove(readyDeviceIds, corporateId);
    onOpenChange(false);
  };

  return (
    <AllocateDevicesModal
      open={open}
      devices={selectedRows}
      isConfirmLoading={isConfirmLoading}
      onOpenChange={onOpenChange}
      onConfirm={handleConfirm}
    />
  );
}
