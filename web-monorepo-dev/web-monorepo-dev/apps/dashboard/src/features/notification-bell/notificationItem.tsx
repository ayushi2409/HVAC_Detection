import { Warning } from "@mui/icons-material";
import { Button, Typography } from "@mui/material";
import { DateTime } from "luxon";
import { useRouter } from "next/navigation";
import { CSSProperties } from "react";

import { severityColors } from "@/app/(private)/dispatcher/_core/hooks/useEquipmentStatus";
import { useGetRuleDetailQuery } from "@/app/(private)/insights/_core/hooks/customInsights.queries";
import { useMarkAsSeen } from "./hooks/useMarkAsSeen";
import {
  NotificationData,
  NotificationToUpdate,
} from "./services/notifications.service";

export function NotificationItem({
  notificationData,
  notification,
  handleClose,
  style,
}: {
  notificationData: NotificationData;
  notification: NotificationToUpdate;
  handleClose: () => void;
  style: CSSProperties;
}) {
  const markAsSeenMutation = useMarkAsSeen();
  const router = useRouter();
  const ruleDetailQuery = useGetRuleDetailQuery(
    notificationData?.alert?.ruleId as string,
  );

  return (
    <div
      style={style}
      className="hover:bg-brand/20 border-brand/50 flex flex-row border-0 border-b border-solid p-4"
    >
      <Warning
        classes={{ root: "text-5xl mr-3" }}
        htmlColor={
          severityColors[ruleDetailQuery?.data?.alert.severity ?? "General"]
        }
      />
      <div className="flex h-full w-full flex-col justify-between">
        <div className="mb-2 flex flex-row justify-around gap-2">
          <div className="w-10/12">
            <p className="m-0 p-0 text-sm">
              <strong>{ruleDetailQuery?.data?.alert?.name}</strong> was detected
              on{" "}
              <strong>
                {
                  notificationData?.equipmentProfile?.data?.equipmentInfo
                    ?.System?.Name
                }
              </strong>
            </p>
            <p className="m-0 text-sm font-semibold">
              {notificationData?.alert?.rule?.alert?.severity}
            </p>
            <p className="m-0 text-sm">
              <strong>{notificationData?.equipment?.pulseId}</strong>, on{" "}
              <strong>{notificationData?.equipment?.building.name}</strong>
            </p>
          </div>
          <div className="flex w-1/3 justify-end">
            <Typography variant="caption" classes={{ root: "text-[10px]" }}>
              {DateTime.fromISO(String(notification.sentAt)).toRelative({
                base: DateTime.fromJSDate(new Date()),
              })}
            </Typography>
          </div>
        </div>
        <div className="flex w-full gap-2">
          <Button
            variant="text"
            color="primary"
            classes={{ root: "-ml-2 text-sm" }}
            onClick={() =>
              markAsSeenMutation.mutate({
                id: notification.id,
                values: {
                  ...notification,
                  status: "Seen",
                  step: "Received",
                  seenAt: new Date(),
                },
              })
            }
          >
            Mark as Seen
          </Button>
          <Button
            variant="text"
            color="primary"
            classes={{ root: " text-sm" }}
            onClick={() => {
              const queryParams = new URLSearchParams({
                insightId: notificationData?.alert?.id,
                equipmentProfileId: notificationData?.equipmentProfile?._id,
                from: DateTime.fromISO(notificationData?.alert?._time)
                  .minus({ minutes: 30 })
                  .toISO(),
                to: DateTime.fromISO(notificationData?.alert?._time)
                  .plus({ minutes: 30 })
                  .toISO(),
              });

              router.push(
                `/equipment/${
                  notificationData.equipment.id
                }/details?${queryParams.toString()}`,
              );
              handleClose();
            }}
          >
            View Details
          </Button>
        </div>
      </div>
    </div>
  );
}
