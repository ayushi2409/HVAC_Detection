"use client";

import {
  CellContext,
  DataTable,
  LinearProgress,
  SelectField,
  SelectItem,
  createColumnHelper,
} from "@nclarity/ui";
import { Equipment, type Kpis } from "@nclarityai/contracts";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Fragment, useState } from "react";

import BuildingsService, {
  EquipmentPerformanceAggregationType,
} from "@/app/(private)/buildings/_core/client";
import { buildingsKeys } from "@/core/factories/queryKeys.factory";
import useGetEquipmentProfileQuery from "@/core/queries/equipmentProfile.queries";
import { formatKpi } from "../hooks/formatKpi";
import { useGetPerformanceIndicatorsByBuildingQuery } from "../hooks/useGetPerformanceIndicatorsQuery";
import { EquipmentPhotoCell } from "./equipmentPhoto";

export function EquipmentNameCell(
  props: CellContext<EquipmentTableDataRow, unknown>,
) {
  const { row } = props;
  const profileQuery = useGetEquipmentProfileQuery(row.original.documentId);

  if (profileQuery.isLoading) {
    return <LinearProgress />;
  }

  const profile = profileQuery.data;
  const isDefaultProfile = profile?.isDefault;

  return isDefaultProfile ? (
    <Link
      href={`/equipment/${profile?.equipmentId}/edit?profileId=${profile?.id}`}
      className="text-brand"
    >
      Add Equipment Profile
    </Link>
  ) : (
    <Link
      href={`/equipment/${profile?.equipmentId}/details?profileId=${profile?.id}`}
      className="text-brand"
    >
      {profile?.data?.equipmentInfo?.System?.Name ?? ""}
    </Link>
  );
}

export type EquipmentTableDataRow = Equipment & {
  kpis: Kpis | undefined;
};

export function AssignedEquipmentTable() {
  const { buildingId } = useParams<{ buildingId: string }>();
  const [kpisAggregationType, setKpisAggregationType] = useState(
    EquipmentPerformanceAggregationType.Daily,
  );
  const kpiQuery = useGetPerformanceIndicatorsByBuildingQuery(
    buildingId as string,
    kpisAggregationType,
  );
  const equipmentPerBuildingQuery = useQuery({
    queryKey: buildingsKeys.equipment(buildingId),
    queryFn: () => BuildingsService.getEquipmentForBuilding(buildingId),
  });

  if (equipmentPerBuildingQuery.isLoading) {
    return <LinearProgress />;
  }

  const equipmentTableData =
    equipmentPerBuildingQuery.data?.map((equipment) => ({
      ...equipment,
      kpis: kpiQuery.data?.find((kpi) => kpi.equipmentId === equipment.id),
    })) ?? [];

  const columnHelper = createColumnHelper<EquipmentTableDataRow>();

  const columns = [
    columnHelper.accessor("id", {
      header: "Photo",
      cell: EquipmentPhotoCell,
      size: 75,
    }),
    columnHelper.accessor("pulseId", {
      header: "Pulse #",
      size: 80,
      cell: ({ row }) => {
        if (!row.original.deviceId) return "-";

        return row.original.pulseId;
      },
    }),
    columnHelper.display({
      header: "Equipment Name",
      cell: EquipmentNameCell,
    }),
    columnHelper.accessor("kpis.totalkWh", {
      header: "Total kWh",
      cell: ({ getValue }) =>
        kpiQuery.isLoading ? (
          <LinearProgress />
        ) : (
          <p className="m-0 p-0 text-sm">{formatKpi(getValue()) ?? "-"}</p>
        ),
      size: 50,
    }),
    columnHelper.accessor("kpis.peakkW", {
      header: "Peak kW",
      cell: ({ getValue }) =>
        kpiQuery.isLoading ? (
          <LinearProgress />
        ) : (
          <p className="m-0 p-0 text-sm">{formatKpi(getValue()) ?? "-"}</p>
        ),
      size: 50,
    }),
    columnHelper.accessor("kpis.runtimeHr", {
      header: "Runtime (hr)",
      cell: ({ getValue }) =>
        kpiQuery.isLoading ? (
          <LinearProgress />
        ) : (
          <p className="m-0 p-0 text-sm">{formatKpi(getValue()) ?? "-"}</p>
        ),
      size: 50,
    }),
    columnHelper.accessor("kpis.callCycles", {
      header: "Cycles",
      cell: ({ getValue }) =>
        kpiQuery.isLoading ? (
          <LinearProgress />
        ) : (
          <p className="m-0 p-0 text-sm">{getValue() ?? "-"}</p>
        ),
      size: 50,
    }),
    columnHelper.accessor("kpis.ampsPerTon", {
      header: "Amps/Ton",
      cell: ({ getValue }) =>
        kpiQuery.isLoading ? (
          <LinearProgress />
        ) : (
          <p className="m-0 p-0 text-sm">{formatKpi(getValue()) ?? "-"}</p>
        ),
      size: 50,
    }),
  ];

  return (
    <Fragment>
      <div className="mb-6 flex flex-row items-center justify-between gap-4">
        <h1 className="text-brand m-0 p-0 text-3xl font-normal">
          Assigned Equipment
        </h1>
        {(equipmentPerBuildingQuery.data?.length ?? 0) > 0 ? (
          <SelectField
            label="KPIs Period"
            className="min-w-[10rem]"
            defaultValue={EquipmentPerformanceAggregationType.Daily}
            onValueChange={(value) =>
              setKpisAggregationType(
                value as EquipmentPerformanceAggregationType,
              )
            }
          >
            <SelectItem value={EquipmentPerformanceAggregationType.Daily}>
              Daily
            </SelectItem>
            <SelectItem value={EquipmentPerformanceAggregationType.Weekly}>
              Weekly
            </SelectItem>
          </SelectField>
        ) : null}
      </div>
      <div className="flex w-full justify-center">
        <DataTable
          data={equipmentTableData}
          columns={columns}
          tablePrefix="Assigned-equipment"
          className="mb-1 w-full text-sm"
          name="equipment"
        />
      </div>
    </Fragment>
  );
}
