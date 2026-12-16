import { conditionColorMap, makeHumanReadableString } from "@nclarity/shared";
import { Badge } from "@nclarity/ui";
import { EquipmentStatusRecord } from "@nclarityai/contracts";
import Link from "next/link";

export function ConditionChip(props: {
  condition?: EquipmentStatusRecord["condition"];
  deviceId?: string;
}) {
  const { condition, deviceId } = props;

  if (!condition) {
    return null;
  }

  return (
    <Badge color={conditionColorMap[condition]}>
      {deviceId ? (
        <Link
          className="text-inherit no-underline"
          href={`/equipment/${deviceId}`}
        >
          {makeHumanReadableString(condition)}
        </Link>
      ) : (
        makeHumanReadableString(condition)
      )}
    </Badge>
  );
}
