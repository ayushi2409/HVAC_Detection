"use client";

import { Accordion, TableComponent as Table, TableBody } from "@nclarity/ui";

import { useGetCBMHistoryQuery } from "../../queries";
import { CBMTableSkeleton } from "../CbmTableSkeleton";
import { CbmTableHeader } from "../buildingTable/components";
import { CBMHistoryRow } from "./rowComponent";

type CBMHistoryTableProps = {
  equipmentId: string;
  buildingId: string;
  insightId: string;
  timezone?: string;
};

export function CBMHistoryTable({
  equipmentId,
  buildingId,
  insightId,
  timezone,
}: CBMHistoryTableProps) {
  const history = useGetCBMHistoryQuery({
    equipmentId,
    buildingId,
    insightId,
  });

  if (history.isLoading) {
    return <CBMTableSkeleton />;
  }

  return (
    <Table className="w-full border-collapse">
      <CbmTableHeader
        labels={["Last trip", "Status", "Relapse count", "Duration", ""]}
      />
      <Accordion asChild type="multiple">
        <TableBody className="w-full bg-white">
          {history.data?.map((item) => (
            <CBMHistoryRow key={item.id} data={item} timezone={timezone} />
          ))}
        </TableBody>
      </Accordion>
    </Table>
  );
}
