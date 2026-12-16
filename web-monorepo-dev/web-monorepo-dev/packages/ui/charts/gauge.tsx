"use client";

import { AgChartInstance, AgRadialGaugeOptions } from "ag-charts-enterprise";
import { AgGauge } from "ag-charts-react";
import clsx from "clsx";
import { HTMLAttributes, useRef } from "react";
import { twMerge } from "tailwind-merge";

import { shouldRenderValue, signifyDigit } from "./helpers";
import { agNclarityTheme } from "./theme";

type GaugeOptions = AgRadialGaugeOptions;

export type GaugeProps = {
  options: GaugeOptions;
  title: string;
  labels?: Array<{
    key: string;
    value?: number;
    value2?: number;
    unit?: string;
    unit2?: string;
    className?: string;
  }>;
  unit?: string;
  chartClassName?: string;
} & HTMLAttributes<HTMLDivElement>;

export function GaugeChart(props: GaugeProps) {
  const {
    options,
    title,
    labels,
    unit,
    className,
    chartClassName,
    ...otherProps
  } = props;
  const chartRef = useRef<AgChartInstance>(null);
  const activeColor = options.bar?.fill as string;

  return (
    <div
      className={twMerge(
        "flex w-full flex-col items-center justify-start",
        className,
      )}
      {...otherProps}
    >
      <div
        className={twMerge(
          "flex h-64 w-full items-center justify-center",
          chartClassName,
        )}
      >
        <AgGauge
          ref={chartRef}
          className="h-full w-full"
          options={{
            ...options,
            padding: {
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
            },
            type: "radial-gauge",
            tooltip: {
              ...options.tooltip,
              enabled: false,
            },
            startAngle: -140,
            endAngle: 140,
            theme: agNclarityTheme,
            scale: {
              ...options.scale,
              interval: {
                ...options.scale?.interval,
                values: [options.scale?.min ?? 0, options.scale?.max ?? 300],
              },
            },
          }}
        />
      </div>
      <div className="flex h-32 max-w-60 flex-col items-center justify-start">
        <h2 className="mb-2 text-base">{title}</h2>
        {labels?.map((item) => (
          <div
            key={`key_${item.key}`}
            className={clsx(
              twMerge(
                "grid w-full grid-cols-4 items-center justify-between gap-x-1 text-sm",
                item.className,
                item.value2 ? "grid-cols-4" : "grid-cols-3",
              ),
            )}
          >
            <p className="col-span-2 m-0 font-medium">{item?.key}</p>
            <div
              className={twMerge(
                "col-span-1 flex w-full items-center justify-end gap-0",
              )}
            >
              <p className="m-0 text-left" style={{ color: activeColor }}>
                {shouldRenderValue(item.value)
                  ? signifyDigit(item?.value ?? 0, unit)
                  : "-"}
              </p>
              {shouldRenderValue(item.value) ? (
                <p className="m-0 text-left" style={{ color: activeColor }}>
                  {item?.unit || unit}
                </p>
              ) : null}
            </div>
            {item?.value2 ? (
              <div className="col-span-1 flex w-full items-center justify-start gap-0">
                <p className="m-0 text-left" style={{ color: activeColor }}>
                  {shouldRenderValue(item.value2)
                    ? signifyDigit(item?.value2 ?? 0, unit)
                    : "-"}
                </p>
                {shouldRenderValue(item.value2) ? (
                  <p className="m-0 text-left" style={{ color: activeColor }}>
                    {item?.unit2}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export type { GaugeOptions };
