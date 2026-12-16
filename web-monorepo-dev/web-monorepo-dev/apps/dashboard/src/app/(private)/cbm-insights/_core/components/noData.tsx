import { InformationCircleIcon } from "@heroicons/react/20/solid";
import clsx from "classnames";
import React from "react";

export function NoData() {
  return (
    <div
      className={clsx(
        "grid h-28 place-items-center items-center py-6 text-center",
      )}
    >
      <div>
        <InformationCircleIcon className="h-14 w-14" />
      </div>
      <p>No data found.</p>
    </div>
  );
}
