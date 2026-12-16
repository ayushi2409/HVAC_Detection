import clsx from "classnames";
import React from "react";

export interface ScheduleRowProps {
  label: React.ReactNode;
  value: React.ReactNode;
  className?: string;
}

export function ScheduleRow({ label, value, className }: ScheduleRowProps) {
  return (
    <div
      className={clsx(
        "flex items-center justify-between border-0 border-b-2 border-solid border-gray-200 pb-2",
        className,
      )}
    >
      <dt className="flex items-center gap-2">{label}</dt>
      <dd className="m-0 flex flex-1 items-center justify-end gap-4 pl-12">
        {value}
      </dd>
    </div>
  );
}
