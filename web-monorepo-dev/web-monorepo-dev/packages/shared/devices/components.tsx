"use client";

import { Badge, Tooltip } from "@nclarity/ui";
import { DateTime } from "luxon";
import { useState } from "react";

import { makeHumanReadableString } from "../helpers";
import { useIntersectionObserver } from "../hooks/observer";
import { stateColorMap } from "./cells";
import { useGetDeviceStatusQuery } from "./query";

export function DeviceStatusBadge(props: { deviceId: string }) {
  const { deviceId } = props;
  const [shouldFetch, setShouldFetch] = useState(false);

  const targetRef = useIntersectionObserver<HTMLDivElement>(
    () => setShouldFetch(true),
    { rootMargin: "0px 0px 0px 0px" },
  );

  const statusQuery = useGetDeviceStatusQuery(deviceId, {
    enabled: shouldFetch,
  });

  if (!shouldFetch) {
    return <div ref={targetRef} className="h-6 w-16 rounded-md bg-gray-200" />;
  }

  if (statusQuery.isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-6 w-16 rounded-md bg-gray-200" />
      </div>
    );
  }

  const value = statusQuery.data?.status ?? "Offline";

  let message = "No report in last hour";

  if (statusQuery.data?.lastRead) {
    const lastRead = DateTime.fromISO(statusQuery.data.lastRead);

    if (value === "Offline") {
      if (lastRead.diffNow("hours").as("hours") >= -2) {
        message = `No data within last ${lastRead
          .toRelative()
          ?.replace(" ago", "")}`;
      } else {
        message = `Last report on ${lastRead.toFormat("yyyy-MM-dd HH:mm:ss")}`;
      }
    } else {
      message = `Data within last ${DateTime.fromISO(
        statusQuery.data.lastRead.toString(),
      )
        .toRelative({
          style: "long",
        })
        ?.replace(" ago", "")}`;
    }
  }

  return (
    <Tooltip title={message}>
      <div>
        <Badge color={stateColorMap[value as keyof typeof stateColorMap]}>
          {makeHumanReadableString(value)}
        </Badge>
      </div>
    </Tooltip>
  );
}

export function FirmwareVersion(props: { deviceId: string }) {
  const { deviceId } = props;
  const [shouldFetch, setShouldFetch] = useState(false);

  const targetRef = useIntersectionObserver<HTMLDivElement>(
    () => setShouldFetch(true),
    { rootMargin: "0px 0px 0px 0px" },
  );

  const statusQuery = useGetDeviceStatusQuery(deviceId, {
    enabled: shouldFetch,
  });

  if (!shouldFetch) {
    return <div ref={targetRef} className="h-6 w-16 rounded-md bg-gray-200" />;
  }

  if (statusQuery.isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-6 w-16 rounded-md bg-gray-200" />
      </div>
    );
  }

  if (statusQuery.isSuccess && statusQuery.data?.firmwareVersion) {
    return <span>{statusQuery.data?.firmwareVersion}</span>;
  }

  return null;
}
