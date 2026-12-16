import { ClockIcon } from "@heroicons/react/24/outline";
import { Air, DeviceThermostat } from "@mui/icons-material";
import clsx from "classnames";
import { DateTime } from "luxon";
import { Fragment } from "react";

import { ScheduleRow } from "./scheduleRow";

export interface ScheduleEntryProps {
  time: string;
  heatTemp: number;
  coolTemp: number;
  heatProgress: number;
  coolProgress: number;
  system: string;
  fanMode: string;
  fanActive?: boolean;
}

export function ScheduleEntry({
  time,
  heatTemp,
  coolTemp,
  heatProgress,
  coolProgress,
  system,
  fanMode,
  fanActive = false,
}: ScheduleEntryProps) {
  const formattedTime = DateTime.fromFormat(time, "HH:mm").toFormat("h:mm a");

  return (
    <dl className="m-0 flex flex-col gap-4 border-0 border-b-2 border-solid border-gray-200 px-4 py-6 first:pt-0 last:border-b-0 last:pb-0">
      <div className="flex items-center gap-2">
        <ClockIcon className="h-6 w-6" />
        <p className="m-0 p-0 text-xl font-medium text-gray-900">
          {formattedTime}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <ScheduleRow
          label={
            <Fragment>
              <DeviceThermostat
                className="text-red-500"
                sx={{ fontSize: 28 }}
              />
              <span className="text-base text-gray-600">Heat Setting</span>
            </Fragment>
          }
          value={
            <Fragment>
              <span className="text-base font-medium text-gray-900">
                {heatTemp}°
              </span>
              <div className="h-1.5 w-24 rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-red-600"
                  style={{ width: `${heatProgress}%` }}
                />
              </div>
            </Fragment>
          }
        />

        <ScheduleRow
          label={
            <Fragment>
              <DeviceThermostat
                className="text-sky-500"
                sx={{ fontSize: 28 }}
              />
              <span className="text-base text-gray-600">Cool Setting</span>
            </Fragment>
          }
          value={
            <Fragment>
              <span className="text-base font-medium text-gray-900">
                {coolTemp}°
              </span>
              <div className="h-1.5 w-24 rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-sky-400"
                  style={{ width: `${coolProgress}%` }}
                />
              </div>
            </Fragment>
          }
        />
      </div>

      <div className="flex flex-col gap-2 border-t-2 border-gray-100">
        <ScheduleRow
          label={<span className="text-base text-gray-600">System</span>}
          value={
            <span className="text-base font-medium text-gray-900">
              {system}
            </span>
          }
        />
        <ScheduleRow
          label={
            <Fragment>
              <Air className="text-gray-400" sx={{ fontSize: 24 }} />
              <span className="text-base text-gray-600">Fan</span>
            </Fragment>
          }
          value={
            <div
              className={clsx(
                "flex items-center justify-center rounded-lg px-5 py-2 text-base font-bold uppercase tracking-tight",
                fanActive
                  ? "bg-cyan-100/50 text-cyan-600"
                  : "bg-gray-100 text-gray-500",
              )}
            >
              {fanMode}
            </div>
          }
        />
      </div>
    </dl>
  );
}
