"use client";

import { makeHumanReadableString } from "@nclarity/shared";
import { TableCell, TableRow } from "@nclarity/ui";
import { EyeIcon } from "@heroicons/react/24/solid";
import { InsightFrequency } from "@nclarityai/contracts";
import clsx from "classnames";
import { DateTime } from "luxon";
import { useRouter } from "next/navigation";
import { Fragment } from "react";

import { Relapse } from "../../services/client";

type DataLogRowProps = {
  equipmentId: string;
  equipmentProfileId?: string;
  relapses: Relapse[];
  frequency: InsightFrequency;
  timezone?: string;
};

DateTime.prototype.toInputDateTimeLocal = function (): string {
  const _self = this as DateTime;

  return _self.toFormat("LLL d, yyyy 'at' h:mm:ss a");
};

export function DataLogRow({
  equipmentId,
  equipmentProfileId,
  relapses,
  frequency,
  timezone,
}: DataLogRowProps) {
  const router = useRouter();
  const searchParams = new URLSearchParams();

  return (
    <Fragment>
      {relapses.map((relapse, index) => {
        const formattedTimestamp = DateTime.fromISO(
          String(relapse.createdAt),
        ).toBuildingTime(timezone);

        return (
          <TableRow
            key={relapse.id}
            className={clsx("hover:cursor-pointer hover:bg-gray-50")}
          >
            <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 px-2 py-0">
              {relapses.length - index}
            </TableCell>
            <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 px-2 py-0">
              <p>{formattedTimestamp}</p>
            </TableCell>
            <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 px-2 py-0">
              <EyeIcon
                className="w-[24px] cursor-pointer fill-[#6f359e]"
                onClick={() => {
                  const date = DateTime.fromISO(String(relapse.createdAt));

                  searchParams.set("from", date.minus({ hours: 1 }).toISO());
                  searchParams.set("to", date.plus({ hours: 1 }).toISO());
                  searchParams.set(
                    "equipmentProfileId",
                    equipmentProfileId as string,
                  );

                  router.push(
                    `/equipment/${equipmentId}/details?${searchParams.toString()}`,
                  );
                }}
              />
            </TableCell>
            <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 px-2 py-0">
              <p>{makeHumanReadableString(frequency?.durationType ?? "")}</p>
            </TableCell>
            <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 px-2 py-0">
              <p>{relapse.meta.occurrences}</p>
            </TableCell>
          </TableRow>
        );
      })}
    </Fragment>
  );
}
