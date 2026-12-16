import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  RadixDropdown,
  StatusBar,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@nclarity/ui";
import { ChevronRightIcon } from "@heroicons/react/24/solid";
import { Building } from "@nclarityai/contracts";
import { useQueryClient } from "@tanstack/react-query";
import clsx from "classnames";
import { DateTime } from "luxon";
import { Fragment } from "react";

import { getBuildingTimezone } from "@/core/utils/timezone.utils";
import { useResolveAllCbmInsights } from "../../hooks/resolveAllCbmInsights";
import { useReviewAllCbmInsights } from "../../hooks/reviewAllCbmInsights";
import { useUnenrollBuilding } from "../../hooks/unrollBuilding";
import { useGetCBMConditionStatusQuery } from "../../queries";
import { CBMQueryKeys } from "../../queryKeys";
import { EquipmentTable } from "../equipmentTable/equipmentTable";

export function CbmTableHeader({
  labels,
  className,
}: {
  labels: string[];
  className?: string;
}) {
  return (
    <TableHeader className="bg-gray-100">
      <TableRow className={clsx("shadow-sm", className)}>
        {labels.map((label, index) => (
          <TableHead
            key={`${label}-${index}`}
            className="text-sm font-semibold"
          >
            {label}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  );
}

export function CbmBuildingTableRow({ building }: { building: Building }) {
  const { mutation: unenrollBuildingMutation } = useUnenrollBuilding();
  const { mutation: reviewInsightsMutation } = useReviewAllCbmInsights();
  const { mutation: resolveInsightsMutation } = useResolveAllCbmInsights();
  const queryClient = useQueryClient();

  const cbmConditionStatus = useGetCBMConditionStatusQuery({
    buildingId: building.id,
  });

  const formattedData = Object.entries(
    cbmConditionStatus.data?.cbmStatus ?? {},
  ).map(([severity, details]) => ({
    severity: severity as
      | "Stable"
      | "Reviewed"
      | "Moderate"
      | "General"
      | "Critical",
    count: details?.amount ?? 0,
  }));

  const lastTripDate = (() => {
    const createdAt = cbmConditionStatus.data?.lastTrip?.createdAt;

    if (!createdAt) return "";

    const tz = getBuildingTimezone(building.latitude, building.longitude);

    return DateTime.fromISO(String(createdAt)).toBuildingTime(tz);
  })();

  return (
    <AccordionItem key={building.id} asChild value={building.id}>
      <Fragment>
        <TableRow key={building.id} className="cursor-pointer">
          <AccordionTrigger asChild>
            <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200">
              <ChevronRightIcon className="mr-2 h-4 w-4 transition-transform duration-200 data-[state=open]:rotate-180" />
              {building.name}
            </TableCell>
          </AccordionTrigger>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200">
            {cbmConditionStatus.isInitialLoading ? (
              <div className="animate-pulse">
                <div className="h-4 w-14 rounded-md bg-gray-200" />
              </div>
            ) : (
              lastTripDate
            )}
          </TableCell>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200">
            <StatusBar data={formattedData} />
          </TableCell>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200">
            {cbmConditionStatus.isInitialLoading ? (
              <div className="animate-pulse">
                <div className="h-4 w-14 rounded-md bg-gray-200" />
              </div>
            ) : (
              cbmConditionStatus.data?.activeInsightsCount ?? null
            )}
          </TableCell>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 text-right">
            <RadixDropdown
              items={[
                {
                  label: "Unenroll",
                  onClick: () => {
                    unenrollBuildingMutation.mutate({
                      buildingId: building.id,
                    });

                    queryClient.invalidateQueries({
                      queryKey: [CBMQueryKeys.buildingList],
                    });
                  },
                },
                {
                  label: "Review All",
                  onClick: () => {
                    reviewInsightsMutation.mutate({
                      buildingId: building.id,
                    });
                  },
                },
                {
                  label: "Resolve All",
                  onClick: () => {
                    resolveInsightsMutation.mutate(
                      {
                        buildingId: building.id,
                      },
                      {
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
                      },
                    );
                  },
                },
              ]}
            />
          </TableCell>
        </TableRow>
        <RowForBuilding buildingId={building.id} />
      </Fragment>
    </AccordionItem>
  );
}

function RowForBuilding(props: { buildingId: string }) {
  const { buildingId } = props;

  return (
    <TableRow>
      <TableCell colSpan={5} className="w-full bg-gray-50 p-0">
        <AccordionContent asChild>
          <div className="before:border-brand relative w-full bg-gray-50 py-4 pl-10 before:absolute before:left-6 before:top-0 before:block before:h-[50%] before:w-4 before:rounded-bl-full before:border-l-2 before:border-r-0 before:border-t-0 before:border-solid before:content-['']">
            <div className="border-brand w-full rounded-md border-y-0 border-l-8 border-r-0 border-solid">
              <EquipmentTable buildingId={buildingId} />
            </div>
          </div>
        </AccordionContent>
      </TableCell>
    </TableRow>
  );
}
