"use client";

import { Accordion, TableComponent as Table, TableBody } from "@nclarity/ui";

import { useGetAllEquipmentQuery } from "@/core/queries/equipment.queries";
import { CBMTableSkeleton } from "../CbmTableSkeleton";
import { CbmTableHeader } from "../buildingTable/components";
import { CbmEquipmentTableRow } from "./rowComponent";

export function EquipmentTable({ buildingId }: { buildingId: string }) {
  const equipment = useGetAllEquipmentQuery();

  const equipmentByBuilding = equipment.data?.data.filter(
    (item) => item.buildingId === buildingId,
  );

  if (equipment.isLoading) {
    return <CBMTableSkeleton />;
  }

  return (
    <Table className="w-full border-collapse">
      <CbmTableHeader
        labels={[
          "Equipment",
          "Last Trip",
          "CBM Status",
          "Active CBM Insights",
          "",
        ]}
      />
      <Accordion asChild type="multiple">
        <TableBody className="bg-white">
          {equipmentByBuilding?.map((equipment) => (
            <CbmEquipmentTableRow key={equipment.id} equipment={equipment} />
          ))}
        </TableBody>
      </Accordion>
    </Table>
  );
}
