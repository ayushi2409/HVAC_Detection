import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  RadixDropdown,
  Switch,
  TableCell,
  TableRow,
} from "@nclarity/ui";
import { ChevronRightIcon } from "@heroicons/react/24/solid";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { Fragment, useState } from "react";

import { useActiveInsights } from "@/app/(private)/insights/_core/hooks/useActiveInsights";
import { useResolveOneCbmInsight } from "../../hooks/resolveOneHistoryItem";
import { useReviewOneCbmInsight } from "../../hooks/reviewOneHistoryItem";
import { CBMService, GetCBMInsightsResponseData } from "../../services/client";
import { CBMHistoryTable } from "../HistoryTable/cbmHistoryTable";

export function CbmInsightTableRow({
  data,
  timezone,
}: {
  data: GetCBMInsightsResponseData;
  timezone?: string;
}) {
  const queryClient = useQueryClient();
  const countQuery = useQuery({
    queryKey: ["count", data.id],
    queryFn: () =>
      CBMService.getCbmHistoryCount({
        equipmentId: data.equipmentId,
        buildingId: data.buildingId,
        insightRuleId: data.insightRule.id,
      }),
  });

  const { mutation: reviewOneCbmAlert } = useReviewOneCbmInsight();

  const { mutation: resolveOneCbmAlert } = useResolveOneCbmInsight();

  const [checked, setChecked] = useState(true);
  const { mutation } = useActiveInsights(data.insightRule);
  const createdAt = data.lastTrip.createdAt;
  let lastTripDate = "";

  if (createdAt) {
    lastTripDate = DateTime.fromISO(String(createdAt)).toBuildingTime(timezone);
  }

  return (
    <AccordionItem asChild value={data.id}>
      <Fragment>
        <TableRow className="hover:cursor-pointer hover:bg-gray-50">
          <AccordionTrigger asChild>
            <TableCell className="table-cell border-x-0 border-b border-t-0 border-solid border-gray-200">
              <ChevronRightIcon className="h-4 w-4 transition-transform duration-200 data-[state=open]:rotate-180" />
              {data.insightRule.alert.name}
            </TableCell>
          </AccordionTrigger>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200">
            {lastTripDate}
          </TableCell>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200">
            <p
              className={`text-statusText-${data.insightRule.alert.severity.toLowerCase()} m-0 text-sm font-semibold`}
            >
              {data.insightRule.alert.severity}
            </p>
          </TableCell>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200">
            {countQuery.isLoading ? (
              <div className="animate-pulse">
                <div className="h-6 w-14 rounded-md bg-gray-200" />
              </div>
            ) : (
              <p>{countQuery.data}</p>
            )}
          </TableCell>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200">
            <Switch
              checked={checked}
              onCheckedChange={() => {
                setChecked(!checked);
                mutation.mutate(
                  //It returns void, so we don't have any data. For this reason, on success, we set it to false, and to true if it fails.
                  {
                    equipmentId: data.equipmentId,
                    ruleId: data.insightRule.id,
                    isActive: !checked,
                  },
                  {
                    onSuccess: () => {
                      setChecked(false);
                    },
                    onError: () => {
                      setChecked(true);
                    },
                  },
                );
              }}
            />
          </TableCell>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 py-2">
            <RadixDropdown
              items={[
                {
                  label: "Review",
                  onClick: () => {
                    reviewOneCbmAlert.mutate(data.id, {
                      onSuccess: () => {
                        queryClient.invalidateQueries({
                          queryKey: ["cbmConditionStatus"],
                          exact: false,
                        });

                        queryClient.invalidateQueries({
                          queryKey: ["cbmInsightsPerEquipment"],
                          exact: false,
                        });
                      },
                    });
                  },
                },
                {
                  label: "Resolve",
                  onClick: () => {
                    resolveOneCbmAlert.mutate(data.id, {
                      onSuccess: () => {
                        queryClient.invalidateQueries({
                          queryKey: ["cbmConditionStatus"],
                          exact: false,
                        });

                        queryClient.invalidateQueries({
                          queryKey: ["cbmInsightsPerEquipment"],
                          exact: false,
                        });
                      },
                    });
                  },
                },
              ]}
            />
          </TableCell>
        </TableRow>
        <HistoryTableRowRenderer data={data} timezone={timezone} />
      </Fragment>
    </AccordionItem>
  );
}
function HistoryTableRowRenderer(props: {
  data: GetCBMInsightsResponseData;
  timezone?: string;
}) {
  const { data, timezone } = props;

  return (
    <TableRow>
      <TableCell colSpan={5} className="w-full bg-gray-50 p-0">
        <AccordionContent asChild>
          <div className="before:border-brand relative w-full bg-gray-50 py-4 pl-10 before:absolute before:left-6 before:top-0 before:block before:h-[50%] before:w-4 before:rounded-bl-full before:border-l-2 before:border-r-0 before:border-t-0 before:border-solid before:content-['']">
            <div className="border-brand w-full rounded-md border-y-0 border-l-8 border-r-0 border-solid">
              <CBMHistoryTable
                insightId={data.insightRuleId}
                equipmentId={data.equipmentId}
                buildingId={data.buildingId}
                timezone={timezone}
              />
            </div>
          </div>
        </AccordionContent>
      </TableCell>
    </TableRow>
  );
}
