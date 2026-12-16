import { DateTime } from "luxon";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { determineBucket } from "../helpers";
import { useTimeSelectorStore } from "../store";

export function useShiftTimeRange() {
  const { startDate, endDate, setDatesAndBucket } = useTimeSelectorStore();
  const router = useRouter();
  const pathname = usePathname();
  const canMoveForward = endDate.diff(DateTime.now(), "minutes").minutes < -10;

  const searchParams = useSearchParams();
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const onShiftTimeRequest = (direction: "backward" | "forward") => {
    if (!canMoveForward && direction === "forward") {
      return;
    }

    const searchParams = new URLSearchParams();
    const { newStartDate, newEndDate, bucket, granularity } = shiftTimeRange(
      startDate,
      endDate,
      direction,
    );

    searchParams.set("from", newStartDate.toISO());
    searchParams.set("to", newEndDate.toISO());

    if (from && to) {
      router.push(`${pathname}?${searchParams.toString()}`, { scroll: false });
    } else {
      setDatesAndBucket(newStartDate, newEndDate, bucket, granularity);
    }
  };

  return { onShiftTimeRequest, canMoveForward };
}

function shiftTimeRange(
  startDate: DateTime,
  endDate: DateTime,
  direction: "backward" | "forward",
) {
  const elapsedTime = endDate.diff(startDate, ["days", "hours"]);

  const newStartDate =
    direction === "backward"
      ? DateTime.fromISO(startDate.minus(elapsedTime).toISO())
      : DateTime.fromISO(startDate.plus(elapsedTime).toISO());

  const newEndDate =
    direction === "backward"
      ? DateTime.fromISO(endDate.minus(elapsedTime).toISO())
      : DateTime.fromISO(endDate.plus(elapsedTime).toISO());

  const diff = newEndDate.diff(newStartDate, ["days", "hours"]);

  const bucket = determineBucket({
    hours: parseInt(diff?.hours.toFixed(2)),
    days: diff.days,
  });

  return {
    newStartDate,
    newEndDate,
    bucket: bucket.bucket,
    granularity: bucket.granularity,
  };
}
