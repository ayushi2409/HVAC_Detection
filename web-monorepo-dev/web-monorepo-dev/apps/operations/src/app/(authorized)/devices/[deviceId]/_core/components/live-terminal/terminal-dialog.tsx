"use client";

import { DialogClose, DialogTitle } from "@nclarity/ui";
import { Fragment } from "react";

import { isPulse2Series } from "@/app/(authorized)/devices/[deviceId]/_core/components/remote-actions/rules";
import { LiveStreamPane } from "./live-stream-pane";
import { TerminalPane } from "./terminal-pane";

export function TerminalDialog({
  deviceId,
  deviceTypeName,
  onClose,
}: {
  deviceId: string;
  deviceTypeName: string;
  onClose: () => void;
}) {
  return (
    <Fragment>
      <DialogTitle className="my-0 flex shrink-0 items-center justify-between bg-gray-50 p-4 text-lg font-bold text-black/80">
        <div className="leading-none">
          <h1 className="my-0 text-xl">Live Terminal</h1>
          <p className="my-0 text-sm font-light">
            Target: <span className="font-bold">{deviceId}</span>
          </p>
        </div>
        <DialogClose onClick={onClose} />
      </DialogTitle>
      <div className="flex min-h-0 flex-1 flex-col gap-2 p-3">
        <div className="flex min-h-0 flex-[3] flex-col overflow-hidden rounded-[10px] border border-slate-700 bg-slate-900">
          <TerminalPane
            deviceId={deviceId}
            isPulse2={isPulse2Series(deviceTypeName)}
          />
        </div>
        <div className="flex min-h-0 flex-[7] flex-col overflow-hidden rounded-[10px] border border-slate-700 bg-slate-900">
          <LiveStreamPane deviceId={deviceId} />
        </div>
      </div>
    </Fragment>
  );
}
