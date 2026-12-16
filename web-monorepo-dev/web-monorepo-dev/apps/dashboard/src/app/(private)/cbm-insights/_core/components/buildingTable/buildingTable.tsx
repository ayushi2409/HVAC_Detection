"use client";

import { Accordion, TableComponent as Table, TableBody } from "@nclarity/ui";

import { useGetAllCBMBuildingsQuery } from "../../queries";
import { CBMTableSkeleton } from "../CbmTableSkeleton";
import { CbmBuildingTableRow, CbmTableHeader } from "./components";

export function CBMBuildingTable() {
  const buildingsQuery = useGetAllCBMBuildingsQuery();

  if (buildingsQuery.isLoading) {
    return <CBMTableSkeleton />;
  }

  return (
    <Table className="mt-8 w-full rounded-sm bg-white">
      <CbmTableHeader
        labels={[
          "Building",
          "Last Trip",
          "CBM Status",
          "Active CBM Insights",
          "",
        ]}
      />
      <Accordion asChild type="multiple">
        <TableBody>
          {buildingsQuery.data?.map((building) => (
            <CbmBuildingTableRow key={building.id} building={building} />
          ))}
        </TableBody>
      </Accordion>
    </Table>
  );
}
