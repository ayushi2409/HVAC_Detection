import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  ConfirmModal,
  RadixDropdown,
  TableCell,
  TableRow,
} from "@nclarity/ui";
import { ChevronRightIcon } from "@heroicons/react/24/solid";
import { AlertTriggerStatus } from "@nclarityai/contracts";
import { useQueryClient } from "@tanstack/react-query";
import clsx from "classnames";
import { DateTime } from "luxon";
import { Fragment, useState } from "react";

import { useDeleteMultipleHistoryItem } from "../../hooks/deleteMultipleHistoryItems";
import { useDeleteSingleHistoryItem } from "../../hooks/deleteSingleHistoryItem";
import { useResolveOneCbmInsight } from "../../hooks/resolveOneHistoryItem";
import { useReviewOneCbmInsight } from "../../hooks/reviewOneHistoryItem";
import { useGetCBMHistoryQuery } from "../../queries";
import { GetCBMHistoryResponseData } from "../../services/client";
import { CBMTableSkeleton } from "../CbmTableSkeleton";
import { DataLogsTable } from "../dataLogsTable/dataLogsTable";

export function CBMHistoryRow({
  data,
  timezone,
}: {
  data: GetCBMHistoryResponseData;
  timezone?: string;
}) {
  const queryClient = useQueryClient();
  const [openModal, setOpenModal] = useState(false);
  const { mutation: deleteSingleHistoryItem } = useDeleteSingleHistoryItem(
    data.id,
  );
  const { mutation: deleteMultipleHistoryItems } =
    useDeleteMultipleHistoryItem();

  const { mutation: reviewOneCbmAlert } = useReviewOneCbmInsight();

  const { mutation: resolveOneCbmAlert } = useResolveOneCbmInsight();

  const duration = DateTime.fromISO(
    String(data.relapses[0].createdAt ?? ""),
  ).diff(
    DateTime.fromISO(
      String(data.relapses[data.relapses.length - 1]?.createdAt ?? ""),
    ),
  );

  const history = useGetCBMHistoryQuery({
    equipmentId: data.equipmentId,
    buildingId: data.buildingId,
    insightId: data.insightRule.id,
  });

  const createdAt = data.lastTrip.createdAt;
  let formattedLastTrip = "";

  if (createdAt) {
    formattedLastTrip = DateTime.fromISO(String(createdAt)).toBuildingTime(
      timezone,
    );
  }

  if (history.isLoading) {
    return <CBMTableSkeleton />;
  }

  const historyIds = history.data?.map((item) => item.id);

  const options = [
    {
      label: "Review",
      onClick: () => {
        reviewOneCbmAlert.mutate(data.id, {
          onSuccess: () => {
            queryClient.invalidateQueries({
              queryKey: ["cbmHistory"],
              exact: false,
            });
          },
        });
      },
    },
    {
      label: "Resolve",
      onClick: () => {
        resolveOneCbmAlert.mutate(data.id);
      },
    },
    {
      label: "Delete",
      onClick: () => {
        deleteSingleHistoryItem.mutate(data.id, {
          onSuccess: () => {
            queryClient.invalidateQueries({
              queryKey: ["cbmHistory"],
              exact: false,
            });
          },
        });
      },
    },
  ];

  return (
    <AccordionItem asChild value={data.id}>
      <Fragment>
        <ConfirmModal
          title="Delete all history items"
          open={openModal}
          onOpenChange={setOpenModal}
          onConfirm={() => {
            deleteMultipleHistoryItems.mutate(historyIds as string[]);
            setOpenModal(false);
          }}
        >
          <p className="text-sm">
            Are you sure you want to delete all CBM Alerts logs? This action
            cannot be undone.
          </p>
        </ConfirmModal>
        <TableRow className="hover:cursor-pointer hover:bg-gray-50">
          <AccordionTrigger asChild>
            <TableCell className="table-cell border-x-0 border-b border-t-0 border-solid border-gray-200 py-2">
              <ChevronRightIcon className="h-4 w-4 transition-transform duration-200 data-[state=open]:rotate-180" />
              {formattedLastTrip}
            </TableCell>
          </AccordionTrigger>
          <TableCell
            className={clsx(
              "border-x-0 border-b border-t-0 border-solid border-gray-200 py-2",
              data.status.toLocaleLowerCase() === AlertTriggerStatus.RESOLVED &&
                "text-stableAlertSeverity",
              data.status.toLocaleLowerCase() ===
                AlertTriggerStatus.TRIGGERED && "text-criticalAlertSeverity",
              data.status.toLocaleLowerCase() === AlertTriggerStatus.REVIEWED &&
                "text-reviewedAlert",
            )}
          >
            {data.status}
          </TableCell>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 py-2">
            <p className="m-0">{data.relapsesCount}</p>
          </TableCell>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 py-2">
            <p className="m-0">{duration.toFormat("h 'hours', m 'mins'")}</p>
          </TableCell>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 py-2 text-right">
            <RadixDropdown items={options} />
          </TableCell>
        </TableRow>
        <HistoryTableRowRenderer data={data} timezone={timezone} />
      </Fragment>
    </AccordionItem>
  );
}

function HistoryTableRowRenderer(props: {
  data: GetCBMHistoryResponseData;
  timezone?: string;
}) {
  const { data, timezone } = props;

  return (
    <TableRow>
      <TableCell colSpan={5} className="w-full bg-gray-50 p-0">
        <AccordionContent asChild>
          <div className="before:border-brand relative w-full bg-gray-50 py-4 pl-10 before:absolute before:left-6 before:top-0 before:block before:h-[50%] before:w-4 before:rounded-bl-full before:border-l-2 before:border-r-0 before:border-t-0 before:border-solid before:content-['']">
            <div className="border-brand w-full rounded-md border-y-0 border-l-8 border-r-0 border-solid">
              <DataLogsTable
                equipmentId={data.equipmentId}
                insightRuleId={data.insightRule.id}
                cbmHistoryId={data.id}
                timezone={timezone}
              />
            </div>
          </div>
        </AccordionContent>
      </TableCell>
    </TableRow>
  );
}
