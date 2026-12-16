/* eslint-disable react/destructuring-assignment */
import { conditionColorMap, makeHumanReadableString } from "@nclarity/shared";
import { useGetDeviceStatusQuery } from "@nclarity/shared/devices/query";
import { Badge, BadgeButton, CellContext, Tooltip } from "@nclarity/ui";
import { flux } from "@influxdata/influxdb-client";
import { useQuery } from "@tanstack/react-query";
import { ICellRendererParams } from "ag-grid-community";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { TelemetryService } from "@/app/(private)/equipment/[equipmentId]/details/_core/service";
import { EquipmentListWithSetting } from "@/app/(private)/equipment/_core/hooks/useEquipmentList";
import { markEquipmentToDelete } from "@/app/(private)/equipment/_core/store/deleteEquipment";
import TableRowMenu from "@/components/table/RowMenu/tableRowMenu";

function EquipmentListActionsCell(
  props:
    | CellContext<EquipmentListWithSetting, unknown>
    | ICellRendererParams<EquipmentListWithSetting>,
) {
  const equipment =
    "row" in props
      ? (props as CellContext<EquipmentListWithSetting, unknown>).row.original
      : ((props as ICellRendererParams<EquipmentListWithSetting>)
          .data as EquipmentListWithSetting);

  const router = useRouter();
  const actions = {
    handleDelete: () => markEquipmentToDelete(equipment),
    handleEdit: () => {
      return router.push(
        `/equipment/${equipment?.equipmentId}/edit?equipmentProfileId=${equipment?.documentId}`,
      );
    },
  } as Record<string, () => void>;

  if (!equipment?.deviceId) {
    Object.assign(actions, {
      handleAddPulse: () => {
        router.push(
          `/equipment/add?equipmentId=${equipment?.equipmentId}&equipmentProfileId=${equipment?.documentId}`,
        );
      },
    });
  }

  return <TableRowMenu {...actions} />;
}

type Props =
  | CellContext<EquipmentListWithSetting, string>
  | ICellRendererParams<EquipmentListWithSetting, string>;

export function EquipmentListConditionCell(
  props:
    | CellContext<EquipmentListWithSetting, unknown>
    | ICellRendererParams<EquipmentListWithSetting>,
) {
  const router = useRouter();

  if ("node" in props) {
    const { node, data } = props;

    if (node.group) {
      return null;
    }

    if (!data?.equipmentCondition) {
      return <span>-</span>;
    }

    return (
      <BadgeButton
        className="w-max border-none bg-transparent"
        color={
          conditionColorMap[
            data.equipmentCondition as keyof typeof conditionColorMap
          ]
        }
        onClick={() => {
          router.push(
            `/equipment/${data.equipmentId}/details?equipmentProfileId=${data.documentId}`,
          );
        }}
      >
        {makeHumanReadableString(data.equipmentCondition)}
      </BadgeButton>
    );
  }

  const row = props.row.original;
  const condition = props.getValue() as string | undefined;

  if (!condition) {
    return <span>-</span>;
  }

  return (
    <BadgeButton
      className="w-max border-none bg-transparent"
      color={conditionColorMap[condition as keyof typeof conditionColorMap]}
      onClick={() => {
        router.push(
          `/equipment/${row.equipmentId}/details?equipmentProfileId=${row.documentId}`,
        );
      }}
    >
      {makeHumanReadableString(condition)}
    </BadgeButton>
  );
}

export function EquipmentListProfileNameCell(props: Props) {
  if ("node" in props) {
    const { node, data } = props;

    // GROUP ROW
    if (node.group) {
      const firstChild = node.allLeafChildren?.[0]?.data;

      if (!firstChild) {
        return <span>-</span>;
      }

      return (
        <Link
          className="text-brand truncate"
          href={`/equipment/${firstChild.equipmentId}/edit?equipmentProfileId=${firstChild.documentId}`}
        >
          {firstChild.profileName}
        </Link>
      );
    }

    // NORMAL ROW
    if (!data) {
      return <span>-</span>;
    }

    return (
      <Link
        className="text-brand truncate"
        href={`/equipment/${data.equipmentId}/edit?equipmentProfileId=${data.documentId}`}
      >
        {data.profileName}
      </Link>
    );
  }

  const row = props.row.original;
  const value = props.getValue();

  return (
    <Link
      className="text-brand truncate"
      href={`/equipment/${row.equipmentId}/edit?equipmentProfileId=${row.documentId}`}
    >
      {value}
    </Link>
  );
}

export function EquipmentListEquipmentNameCell(props: Props) {
  if ("node" in props) {
    const { node, value, data } = props;

    // GROUP ROW
    if (node.group) {
      const firstChild = node.allLeafChildren?.[0]?.data;

      if (!firstChild) {
        return <span>{value}</span>;
      }

      return (
        <Link
          className="text-brand truncate font-medium"
          href={`/equipment/${firstChild.equipmentId}/details?equipmentProfileId=${firstChild.documentId}`}
        >
          {value}
        </Link>
      );
    }

    // NORMAL ROW
    if (!data) {
      return <span>{value ?? "-"}</span>;
    }

    return (
      <Link
        className="text-brand truncate"
        href={`/equipment/${data.equipmentId}/details?equipmentProfileId=${data.documentId}`}
      >
        {value}
      </Link>
    );
  }

  const value = props.getValue();
  const row = props.row.original;

  return (
    <Link
      className="text-brand truncate"
      href={`/equipment/${row.equipmentId}/details?equipmentProfileId=${row.documentId}`}
    >
      {value}
    </Link>
  );
}

export function EquipmentSpaceTemperatureCell(
  props: ICellRendererParams<EquipmentListWithSetting>,
) {
  const { node, data } = props;
  const equipment = data;
  const statusQuery = useGetDeviceStatusQuery(equipment?.deviceId ?? "");

  if (node.group) {
    return <span>-</span>;
  }

  if (!equipment?.equipmentId) {
    return <span>-</span>;
  }

  const query = flux`
    from(bucket: "devices_telemetry")
      |> range(start: -1h)
      |> filter(fn: (r) => r._measurement == "pelican_thermostat")
      |> filter(fn: (r) => r.equipmentId == ${equipment.equipmentId})
      |> filter(fn: (r) => r._field == "spaceTemp")
      |> last()
      |> pivot(rowKey: ["_time"], columnKey: ["_field"], valueColumn: "_value")
  `.toString();

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { data: telemetry } = useQuery({
    queryKey: ["equipment-list-space-temp", equipment.equipmentId],
    queryFn: () => TelemetryService.getTelemetryWithQuery(query),
    enabled: true,
    refetchInterval: 60000,
  });

  const spaceTemp = telemetry?.[0]?.spaceTemp;

  if (spaceTemp == null || statusQuery.data?.status === "Offline") {
    return <span>-</span>;
  }

  return <span>{Number(spaceTemp).toFixed(1)} °F</span>;
}

function capitalizeFirst(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const modelStatusColorMap: Record<string, "green" | "red"> = {
  active: "green",
  inactive: "red",
};

export function EquipmentModelStatusCell(
  props: ICellRendererParams<EquipmentListWithSetting>,
) {
  const { node, data } = props;

  if (node.group) {
    return <span>-</span>;
  }

  const rawStatus = data?.modelStatus ?? "";

  if (!rawStatus) {
    return <span>-</span>;
  }

  const rawReason = data?.modelStatusReason?.replace(/_/g, " ").trim();
  const reason = rawReason ? capitalizeFirst(rawReason) : "";
  const badge = (
    <Badge color={modelStatusColorMap[rawStatus] ?? "zinc"}>
      {capitalizeFirst(rawStatus)}
    </Badge>
  );

  if (!reason) {
    return badge;
  }

  return (
    <Tooltip
      className="overflow-visible"
      fixedHeight={false}
      side="top"
      title={reason}
    >
      <span className="inline-block">{badge}</span>
    </Tooltip>
  );
}

export const EquipmentListCells = {
  ProfileName: EquipmentListProfileNameCell,
  EquipmentName: EquipmentListEquipmentNameCell,
  Condition: EquipmentListConditionCell,
  Actions: EquipmentListActionsCell,
  SpaceTemperature: EquipmentSpaceTemperatureCell,
  ModelStatus: EquipmentModelStatusCell,
};
