import InformationCircleIcon from "@heroicons/react/24/outline/InformationCircleIcon";
import clsx from "classnames";

export function NoDataRecords() {
  return (
    <div
      className={clsx(
        "grid h-full place-items-center items-center py-6 text-center",
      )}
    >
      <div>
        <InformationCircleIcon className="h-14 w-14" />
      </div>
      <p>
        No data for the selected filters. Please try again with different
        filters.
      </p>
    </div>
  );
}
