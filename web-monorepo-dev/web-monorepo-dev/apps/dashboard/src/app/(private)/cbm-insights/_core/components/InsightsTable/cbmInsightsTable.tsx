"use client";

import { Accordion, TableComponent as Table, TableBody } from "@nclarity/ui";
import { HandThumbUpIcon } from "@heroicons/react/24/outline";

import { useGetCBMInsightPerEquipmentQuery } from "../../queries";
import { CBMTableSkeleton } from "../CbmTableSkeleton";
import { CbmTableHeader } from "../buildingTable/components";
import { CbmInsightTableRow } from "./InsightAccordionItem";

type CBMInsightsTableProps = {
  equipmentId: string;
  buildingId: string;
  timezone?: string;
};

export function CBMInsightsTable({
  equipmentId,
  buildingId,
  timezone,
}: CBMInsightsTableProps) {
  const cbmInsightQuery = useGetCBMInsightPerEquipmentQuery({
    equipmentId,
    buildingId,
  });

  if (cbmInsightQuery.isLoading) {
    return <CBMTableSkeleton />;
  }

  if (cbmInsightQuery.data?.length === 0) {
    return (
      <div className="flex w-full flex-col items-center justify-center bg-white p-4">
        <HandThumbUpIcon className="text-brand-500 mr-2 h-8 w-8" />
        <p className="text-brand text-md m-0 mt-4 text-center font-light">
          There are no CBM alerts triggered for this equipment.
        </p>
      </div>
    );
  }

  return (
    <Table className="w-full border-collapse">
      <CbmTableHeader
        labels={[
          "CBM Insights",
          "Last trip",
          "Severity",
          "Recurrence count",
          "Active",
          "",
        ]}
      />
      <Accordion asChild type="multiple">
        <TableBody className="w-full bg-white">
          {cbmInsightQuery.data?.map((item) => (
            <CbmInsightTableRow key={item.id} data={item} timezone={timezone} />
          ))}
        </TableBody>
      </Accordion>
    </Table>
  );
}
