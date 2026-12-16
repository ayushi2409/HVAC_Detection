"use client";

import { AgTable } from "@nclarity/ui";
import React, { Fragment, useMemo } from "react";

import { useGetAllBuildingsQuery } from "@/core/queries/buildings.queries";
import { DeleteBuilding } from "@/features/buildings/components/delete";
import { NoBuildings } from "@/features/buildings/components/no-data";
import { buildingColumns } from "./columns";

export function BuildingTable() {
  const buildingsQuery = useGetAllBuildingsQuery();
  const dataBuildings = buildingsQuery.data;
  const columnDefs = useMemo(() => buildingColumns, []);

  if (buildingsQuery.isSuccess && (dataBuildings?.length ?? 0) === 0) {
    return <NoBuildings />;
  }

  return (
    <Fragment>
      <AgTable
        key={buildingsQuery.dataUpdatedAt}
        columnDefs={columnDefs}
        rowData={dataBuildings ?? []}
        loading={buildingsQuery?.isLoading}
        tableKey="buildings-list"
      />
      <DeleteBuilding
        onSuccess={() => {
          buildingsQuery.refetch();
        }}
      />
    </Fragment>
  );
}
