"use client";

import { Banner } from "@nclarity/ui/banner/components";
import { DateTime } from "luxon";

import { useShowMessagePreviewStore } from "../store";

function getBannerVariant(
  severity: string,
): "default" | "success" | "error" | "warning" | "info" {
  if (severity === "Urgent") return "error";
  if (severity === "Warning") return "warning";
  if (severity === "Info") return "info";

  return "default";
}

export function MessagePreview({ isAdding }: { isAdding?: boolean }) {
  const { message, shouldShow } = useShowMessagePreviewStore();

  if (!shouldShow) return null;

  return (
    <Banner
      variant={getBannerVariant(message?.severity || "info")}
      role="alert"
    >
      <div className="flex w-full flex-row items-center justify-between gap-2">
        <p className="m-0 block w-full pb-1 text-base font-semibold">
          {message?.title}
        </p>
        {isAdding ? (
          <div className="flex w-full justify-end gap-2">
            <p className="m-0 p-0 text-xs">
              Start Date:{" "}
              {DateTime.fromISO(message?.scheduleStartAt || "").toLocaleString(
                DateTime.DATE_MED,
              )}
            </p>
            <p className="m-0 p-0 text-xs">
              End Date:{" "}
              {DateTime.fromISO(message?.scheduleEndAt || "").toLocaleString(
                DateTime.DATE_MED,
              )}
            </p>
          </div>
        ) : null}
      </div>
      <p className="m-0 block w-full p-0 text-sm  font-medium">
        {message?.message}
      </p>
    </Banner>
  );
}
