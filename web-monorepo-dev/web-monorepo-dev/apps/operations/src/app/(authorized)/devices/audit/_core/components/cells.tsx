import { ICellRendererParams } from "ag-grid-community";
import clsx from "classnames";

import { env } from "@/env/client";

interface Equipment {
  equipmentId: string;
  equipmentProfileId: string;
}

export function MeasureCell<T>(
  props: ICellRendererParams<T, number | undefined>,
) {
  const { value } = props;

  if (!value) {
    return <span className="block text-right">-</span>;
  }

  return <div className={clsx("p-2 text-right")}>{value.toFixed(0)}</div>;
}

export function TemperatureCell<T>(
  props: ICellRendererParams<T, number | undefined>,
) {
  const { value } = props;

  if (!value) {
    return <span className="block text-right">-</span>;
  }

  const isLowerThanMinusTwenty = value < -20;

  return (
    <div
      className={clsx("p-2 text-right", {
        "bg-yellow-200": isLowerThanMinusTwenty,
      })}
    >
      {value.toFixed(0)}
    </div>
  );
}

export function PressureCell<T>(
  props: ICellRendererParams<T, number | undefined>,
) {
  const { value } = props;

  if (!value) {
    return <span className="block text-right">-</span>;
  }

  const isNegative = value < 0;

  return (
    <div
      className={clsx("p-2 text-right", {
        "bg-yellow-200": isNegative,
      })}
    >
      {value.toFixed(0)}
    </div>
  );
}

const dashboardAppUrl = new URL(env.NEXT_PUBLIC_DASHBOARD_URL);

export function PulseIdCell<T extends Equipment>({
  value,
}: ICellRendererParams<T>) {
  const pulseId = value;
  const href = new URL(`/equipment/${value}/details`, dashboardAppUrl);

  href.searchParams.set("equipmentProfileId", value);

  return (
    <div className="p-2">
      <a className="text-brand-500" href={href.toString()}>
        {pulseId}
      </a>
    </div>
  );
}

const formatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "short",
  timeStyle: "short",
});

export function TimestampCell<T>({ value }: ICellRendererParams<T>) {
  const isOlderThan24Hours =
    new Date(value).getTime() < new Date().getTime() - 86400000;
  const formatted = formatter.format(new Date(value));

  if (value === null) {
    return (
      <div className="flex justify-center whitespace-nowrap bg-yellow-200 p-2">
        -
      </div>
    );
  }

  return (
    <div
      className={clsx("flex whitespace-nowrap p-2", {
        "bg-yellow-200": isOlderThan24Hours,
      })}
    >
      {formatted}
    </div>
  );
}
