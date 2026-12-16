"use client";

import type { CellContext } from "@nclarity/ui";
import { ICellRendererParams } from "ag-grid-community";

import { ListAlertsByDevice } from "./component";

type AlertsByDeviceCellProps<T> = (
  | CellContext<T, unknown>
  | ICellRendererParams<T>
) & {
  showAiInsights?: boolean;
};

function AlertsByDeviceCell<T extends { equipmentId?: string }>(
  props: AlertsByDeviceCellProps<T>,
) {
  const { showAiInsights } = props;
  const equipmentId =
    "cell" in props
      ? (props as CellContext<T, unknown>).cell.row.original.equipmentId
      : (props as ICellRendererParams<T>).data?.equipmentId;

  if (!equipmentId) return null;

  return (
    <div className="max-w-[600px]">
      <ListAlertsByDevice
        equipmentId={equipmentId}
        showAiInsights={showAiInsights}
      />
    </div>
  );
}

export const Alerts = {
  ListCell: AlertsByDeviceCell,
};
