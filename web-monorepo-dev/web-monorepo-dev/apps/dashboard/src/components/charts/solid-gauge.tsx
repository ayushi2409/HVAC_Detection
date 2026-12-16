"use client";

import { Typography } from "@mui/material";
import classNames from "classnames";
import type { Options } from "highcharts";
import Highcharts from "highcharts/es-modules/masters/highcharts.src.js";
import { useEffect, useRef } from "react";

import { SignificantDigit } from "@/components/common/SignificantDigit";
import muiTheme, { roboto } from "@/config/theme";
import { signifyDigit } from "@/core/factories/signify";
import "highcharts/es-modules/masters/highcharts-more.src.js";
import "highcharts/es-modules/masters/highstock.src.js";
import "highcharts/es-modules/masters/modules/data.src.js";
import "highcharts/es-modules/masters/modules/export-data.src.js";
import "highcharts/es-modules/masters/modules/exporting.src.js";
import "highcharts/es-modules/masters/modules/no-data-to-display.src.js";
import "highcharts/es-modules/masters/modules/solid-gauge.src.js";
import { DateTime } from "luxon";

export type GaugeProps = {
  title?: string;
  subTitle?: string;
  min?: number;
  max?: number;
  current: number;
  mainUnit: string;
  labels?: Array<{
    key: string;
    value?: number;
    value1?: number;
    value2?: number;
    unit?: string;
    unit1?: string;
    unit2?: string;
  }>;
  activeColor: string;
  options?: Options;
  plotBandValueFrom?: number;
  plotBandValueTo?: number;
  stylesLabels?: string;
};
export function SolidGauge({
  title,
  subTitle,
  options,
  min,
  max,
  plotBandValueFrom,
  plotBandValueTo,
  activeColor,
  current,
  mainUnit,
  labels,
  stylesLabels,
}: GaugeProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const yAxisSelection: Options["yAxis"] = options?.yAxis ?? [
      {
        reversed: false,
        min: min || 0,
        max: max || 1,
        lineWidth: 0,
        tickInterval: 0,
        tickWidth: 0,
        tickColor: "transparent",
        minorTickInterval: undefined,
        zIndex: 1,
        tickAmount: 2,
        title: {
          y: -90,
        },
        labels: {
          y: 20,
          distance: -25,
          style: {
            color: activeColor, // muiTheme.palette.common.coal[0],
            fontSize: "14px",
          },
        },
        plotBands: [
          {
            from: plotBandValueFrom,
            to: plotBandValueTo,
            thickness: "100%",
            outerRadius: "80%",
            innerRadius: "60%",
            borderColor: "#000",
            borderWidth: 2,
            color: "rgba(0,0,0,0)",
            zIndex: 4,
          },
        ],
      },
    ];

    //@ts-expect-error - Highcharts.chart is not typed correctly
    const chart = Highcharts.chart(ref.current, {
      ...options,
      title: {
        text: title,
        verticalAlign: "bottom",
        style: {
          color: muiTheme.palette.common.black,
          fontSize: "14px",
        },
      },
      subtitle: {
        text: subTitle,
        style: {
          textAlign: "left",
        },
      },
      chart: {
        type: "solidgauge",
        margin: [-34, 0, -20, 0],
        spacing: [0, 0, 0, 0],
        width: 200,
        height: 185,
        style: {
          fontFamily: roboto.style.fontFamily,
          fontWeight: `${roboto.style.fontWeight ?? "400"}`,
        },
      },
      time: {
        timezone: DateTime.now().zoneName,
      },
      pane: [
        {
          startAngle: -140,
          endAngle: 140,
          background: [
            {
              outerRadius: "80%",
              innerRadius: "60%",
              backgroundColor: muiTheme.palette.common.grey[2],
              borderColor: "transparent",
              shape: "arc",
            },
          ],
        },
        {
          startAngle: -140,
          endAngle: 140,
          size: "80%",
          background: [],
        },
      ],
      tooltip: {
        enabled: false,
      },
      exporting: {
        enabled: false,
      },
      yAxis: yAxisSelection,
      plotOptions: {
        solidgauge: {
          dataLabels: {
            y: 5,
            borderWidth: 0,
            useHTML: true,
          },
          linecap: "square",
          stickyTracking: false,
        },
      },
      series: [
        {
          type: "solidgauge",
          name: "Your Score",
          data: [
            {
              color: activeColor,
              radius: "80%",
              innerRadius: "60%",
              y: current || 0,
            },
          ],
          dataLabels: [
            {
              format: `<div style="text-align:center;margin-top:-30px;color:${activeColor}">
              <span style="font-size:45px;font-weight:bold;line-height:20px;">${signifyDigit(
                current,
                mainUnit,
              )}</span><br/>
              <span style="font-size:14px">${mainUnit}</span></div>`,
            },
          ],
        },
      ],
    });

    return () => {
      chart.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options]);

  const shouldRenderValue = (value: number | undefined) => {
    if (value === undefined || value === null) return false;

    return true;
  };

  return (
    <div className="flex w-full flex-col items-center justify-center gap-4">
      <div ref={ref} />
      <div className="mt-4">
        {labels?.map((item) => (
          <div
            key={`key_${item.key}`}
            className={classNames(
              stylesLabels || "flex w-full justify-between",
            )}
          >
            <Typography className="w-28 text-sm font-medium">
              {item?.key}
            </Typography>
            <div className="flex w-16 items-center pl-2">
              <Typography style={{ color: activeColor }}>
                {shouldRenderValue(item.value1 || item.value) ? (
                  <SignificantDigit unit={mainUnit}>
                    {item?.value ?? item?.value1 ?? 0}
                  </SignificantDigit>
                ) : (
                  "-"
                )}
              </Typography>
              {shouldRenderValue(item.value1 || item.value) ? (
                <Typography style={{ color: activeColor }}>
                  {item?.unit || item?.unit1}
                </Typography>
              ) : null}
            </div>
            {item?.value2 ? (
              <div className="flex w-20 items-center justify-end">
                <Typography style={{ color: activeColor }}>
                  {shouldRenderValue(item.value2) ? (
                    <SignificantDigit unit={mainUnit}>
                      {item?.value2 || 0}
                    </SignificantDigit>
                  ) : (
                    "-"
                  )}
                </Typography>
                {shouldRenderValue(item.value2) ? (
                  <Typography style={{ color: activeColor }}>
                    {item?.unit2}
                  </Typography>
                ) : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
