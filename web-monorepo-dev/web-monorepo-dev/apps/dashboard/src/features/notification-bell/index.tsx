import { Button, NotificationsIcon } from "@nclarity/ui";
import DraftsRoundedIcon from "@mui/icons-material/DraftsRounded";
import { IconButton, Menu, Typography } from "@mui/material";
import React, { useState } from "react";
import {
  ListChildComponentProps,
  FixedSizeList as MenuItem,
} from "react-window";

import Loader from "../../components/loader/Loader";
import { useMarkAsSeen } from "./hooks/useMarkAsSeen";
import { NotificationItem } from "./notificationItem";
import { useGetUserNotificationsQuery } from "./queries/notifications.queries";
import {
  NotificationData,
  NotificationToUpdate,
} from "./services/notifications.service";

export function NotificationBell() {
  const notificationQuery = useGetUserNotificationsQuery();
  const markAsSeenMutation = useMarkAsSeen();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const notificationRow = ({ index, style }: ListChildComponentProps) => {
    const notification = notificationQuery.data?.[index];
    const notificationData: NotificationData = JSON.parse(
      String(notification?.payload),
    );

    return (
      <NotificationItem
        key={notification?.id}
        style={style}
        notificationData={notificationData}
        notification={notification as NotificationToUpdate}
        handleClose={handleClose}
      />
    );
  };

  return (
    <div className="flex">
      <Button className="relative px-2 sm:px-2" onClick={handleClick}>
        <NotificationsIcon className="h-6 w-6 text-white" />
        {!notificationQuery?.isLoading &&
        notificationQuery.data?.length !== 0 ? (
          <span className="absolute right-4 top-0 z-10 ml-5 mt-2 flex h-3 w-3 rounded-[50%] bg-red-600 " />
        ) : null}
      </Button>
      <Menu
        keepMounted={false}
        id="customized-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        elevation={2}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "left",
        }}
        onClose={handleClose}
      >
        <div className="flex items-center justify-between border-0 border-b-2 border-solid border-[#6f359e] px-2">
          <Typography variant="h6" color="primary">
            Notifications
          </Typography>
          <IconButton
            onClick={() => {
              notificationQuery.data?.forEach((notification) => {
                markAsSeenMutation.mutate({
                  id: notification.id,
                  values: {
                    ...notification,
                    status: "Seen",
                    step: "Received",
                    updatedAt: new Date(),
                    seenAt: new Date(),
                  },
                });
              });
            }}
          >
            <DraftsRoundedIcon classes={{ root: "text-[#6f359e]" }} />
          </IconButton>
        </div>
        {notificationQuery.isLoading ? <Loader /> : null}
        {notificationQuery.isSuccess &&
        (notificationQuery.data?.length ?? 0) > 0 ? (
          <MenuItem
            itemCount={Number(notificationQuery.data?.length)}
            itemSize={150}
            width={470}
            height={
              (notificationQuery.data?.length ?? 0) >= 5
                ? 400
                : 150 * Number(notificationQuery.data?.length)
            }
          >
            {notificationRow}
          </MenuItem>
        ) : (
          <Typography
            variant="h6"
            color="GrayText"
            classes={{ root: "w-96 flex justify-center items-center p-4" }}
          >
            Already up to date
          </Typography>
        )}
      </Menu>
    </div>
  );
}
