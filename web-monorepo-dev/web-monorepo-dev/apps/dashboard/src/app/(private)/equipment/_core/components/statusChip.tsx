import { Chip, ChipProps, Tooltip } from "@mui/material";
import { EquipmentStatusRecord } from "@nclarityai/contracts";
import clsx from "classnames";
import { DateTime } from "luxon";

import { EquipmentStatusMap } from "../hooks/useEquipmentList";

export function PulseStatusChip(
  props: ChipProps & {
    equipmentStatusRecord: EquipmentStatusRecord;
  },
) {
  const { equipmentStatusRecord, ...rest } = props;

  const filledClasses = clsx({
    "alert-stable": equipmentStatusRecord.status === "Online",
    "alert-critical": equipmentStatusRecord.status === "Offline",
    "": equipmentStatusRecord.status === "AwaitingInstallation",
  });

  const Component = (
    <Chip
      {...rest}
      label={EquipmentStatusMap[equipmentStatusRecord.status]}
      classes={{
        root: clsx("mb-1 mr-2 rounded-md p-0 text-xs"),
        filled: filledClasses,
      }}
    />
  );

  if (
    equipmentStatusRecord.status === "Online" &&
    equipmentStatusRecord.lastReadTimestamp
  ) {
    return (
      <Tooltip
        arrow
        placement="top"
        title={
          equipmentStatusRecord.lastReadTimestamp
            ? `Data within last ${DateTime.fromISO(
                equipmentStatusRecord.lastReadTimestamp as unknown as string,
              )
                .toRelative({
                  style: "long",
                })
                ?.replace(" ago", "")}`
            : "No report in last hour"
        }
      >
        {Component}
      </Tooltip>
    );
  }

  if (equipmentStatusRecord.status === "Offline") {
    const lastRead = DateTime.fromISO(
      equipmentStatusRecord.lastReadTimestamp as unknown as string,
    );

    let message = "No report in last hour";

    if (lastRead.diffNow("hours").as("hours") >= -1) {
      message = `No data within ${lastRead.toRelative()?.replace(" ago", "")}`;
    } else if (!lastRead.isValid) {
      message = "";
    } else {
      message = `Last report on ${lastRead.toFormat("yyyy-MM-dd HH:mm:ss")}`;
    }

    return (
      <Tooltip arrow placement="top" title={message}>
        {Component}
      </Tooltip>
    );
  }

  return Component;
}
