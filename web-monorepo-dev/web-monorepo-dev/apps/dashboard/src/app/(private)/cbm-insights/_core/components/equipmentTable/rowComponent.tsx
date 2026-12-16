import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  RadixDropdown,
  StatusBar,
  TableCell,
  TableRow,
} from "@nclarity/ui";
import { ChevronRightIcon } from "@heroicons/react/24/solid";
import { useQueryClient } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { Fragment } from "react";

import { GetAllEquipmentResponseData } from "@/app/(private)/equipment/_core/service.client";
import { getBuildingTimezone } from "@/core/utils/timezone.utils";
import { useResolveAllCbmInsights } from "../../hooks/resolveAllCbmInsights";
import { useReviewAllCbmInsights } from "../../hooks/reviewAllCbmInsights";
import { useGetCBMConditionStatusQuery } from "../../queries";
import { CBMInsightsTable } from "../InsightsTable/cbmInsightsTable";

export function CbmEquipmentTableRow(props: {
  equipment: GetAllEquipmentResponseData;
}) {
  const { equipment } = props;
  const queryClient = useQueryClient();

  const cbmConditionStatus = useGetCBMConditionStatusQuery({
    equipmentId: equipment.id,
  });

  const { mutation: reviewInsightsMutation } = useReviewAllCbmInsights();
  const { mutation: resolveInsightsMutation } = useResolveAllCbmInsights();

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

    const latitude = equipment.building?.latitude;
    const longitude = equipment.building?.longitude;
    const tz =
      typeof latitude === "number" && typeof longitude === "number"
        ? getBuildingTimezone(latitude, longitude)
        : undefined;

    return DateTime.fromISO(String(createdAt)).toBuildingTime(tz);
  })();

  const timezone = (() => {
    const latitude = equipment.building?.latitude;
    const longitude = equipment.building?.longitude;

    if (typeof latitude === "number" && typeof longitude === "number") {
      return getBuildingTimezone(latitude, longitude);
    }

    return undefined;
  })();

  return (
    <AccordionItem asChild value={equipment.id}>
      <Fragment>
        <TableRow className="hover:cursor-pointer hover:bg-gray-50">
          <AccordionTrigger asChild>
            <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200">
              <ChevronRightIcon className="h-4 w-4 transition-transform duration-200 data-[state=open]:rotate-180" />
              {equipment.equipmentProfile?.data.equipmentInfo.System.Name ??
                equipment.pulseId}
            </TableCell>
          </AccordionTrigger>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200">
            {cbmConditionStatus.isInitialLoading ? (
              <div className="animate-pulse">
                <div className="h-6 w-14 rounded-md bg-gray-200" />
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
                <div className="h-6 w-14 rounded-md bg-gray-200" />
              </div>
            ) : (
              cbmConditionStatus.data?.activeInsightsCount
            )}
          </TableCell>
          <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 text-right">
            <RadixDropdown
              items={[
                {
                  label: "Review All",
                  onClick: () => {
                    reviewInsightsMutation.mutate({
                      equipmentId: equipment.id,
                    });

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
                {
                  label: "Resolve All",
                  onClick: () => {
                    resolveInsightsMutation.mutate(
                      {
                        equipmentId: equipment.id,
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
        <RowForEquipment
          equipmentId={equipment.id}
          buildingId={equipment.buildingId}
          timezone={timezone}
        />
      </Fragment>
    </AccordionItem>
  );
}

function RowForEquipment(props: {
  equipmentId: string;
  buildingId: string;
  timezone?: string;
}) {
  const { equipmentId, buildingId, timezone } = props;

  return (
    <TableRow>
      <TableCell colSpan={5} className="w-full bg-gray-50 p-0">
        <AccordionContent asChild>
          <div className="before:border-brand relative w-full bg-gray-50 py-4 pl-10 before:absolute before:left-6 before:top-0 before:block before:h-[50%] before:w-4 before:rounded-bl-full before:border-l-2 before:border-r-0 before:border-t-0 before:border-solid before:content-['']">
            <div className="border-brand w-full rounded-md border-y-0 border-l-8 border-r-0 border-solid">
              <CBMInsightsTable
                equipmentId={equipmentId}
                buildingId={buildingId}
                timezone={timezone}
              />
            </div>
          </div>
        </AccordionContent>
      </TableCell>
    </TableRow>
  );
}
