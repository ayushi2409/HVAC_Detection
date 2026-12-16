import { UnresolvedAlert, setColor } from "@nclarity/shared";
import { Badge } from "@nclarity/ui";
import { DateTime } from "luxon";

export function AlertChip(props: { alert: UnresolvedAlert }) {
  const { alert } = props;

  const trippedDate = DateTime.fromMillis(alert.lastTriggeredAt).toRelative();

  return (
    <Badge
      color={setColor(alert)}
      title={`${alert.alert.name}, was tripped ${trippedDate}`}
    >
      {alert.alert.name}
    </Badge>
  );
}
