"use client";

import { useTheme } from "@mui/material";
import type { Options } from "highcharts";
import Highcharts from "highcharts/es-modules/masters/highcharts.src.js";
import { DateTime } from "luxon";
import { useEffect, useId, useRef } from "react";

import { roboto } from "@/config/theme";
import "highcharts/es-modules/masters/highcharts-more.src.js";
import "highcharts/es-modules/masters/highstock.src.js";
import "highcharts/es-modules/masters/modules/data.src.js";
import "highcharts/es-modules/masters/modules/export-data.src.js";
import "highcharts/es-modules/masters/modules/exporting.src.js";
import "highcharts/es-modules/masters/modules/no-data-to-display.src.js";

export function LineChart({ options }: { options?: Options }) {
  const ref = useRef<HTMLDivElement>(null);
  const muiTheme = useTheme();
  const id = useId();

  useEffect(() => {
    if (!ref.current) {
      return;
    }

    //@ts-expect-error - Highcharts.stockChart is not typed correctly
    const chart = Highcharts.stockChart(ref.current, {
      exporting: {
        enabled: true,
        buttons: {
          contextButton: {
            align: "right",
            verticalAlign: "top",
            x: 0,
            y: -10,
          },
        },
      },
      chart: {
        zooming: {
          mouseWheel: false,
          type: "x",
        },
        scrollablePlotArea: {
          minWidth: 600,
        },
        style: {
          fontFamily: roboto.style.fontFamily,
          fontWeight: `${roboto.style.fontWeight ?? "400"}`,
        },
        type: "line",
      },
      xAxis: {
        type: "datetime",
        labels: {
          overflow: "justify",
        },
        ordinal: false,
      },
      rangeSelector: {
        enabled: false,
      },
      tooltip: {
        valueSuffix: "",
        animation: false,
        valueDecimals: 2,
      },
      time: {
        timezone: DateTime.now().zoneName,
      },
      legend: {
        enabled: true,
        itemStyle: {
          color: muiTheme.palette.text.primary,
        },
        itemHiddenStyle: {
          color: muiTheme.palette.text.disabled,
          textDecoration: "none",
        },
      },
      navigator: {
        enabled: false,
      },
      boost: {
        useGPUTranslations: true,
        // Chart-level boost when there are more than 5 series in the chart
        seriesThreshold: 5,
      },
      plotOptions: {
        series: {
          dataGrouping: {
            enabled: false,
          },
        },
      },
      scrollbar: {
        liveRedraw: false,
      },
      pane: {
        size: "90%",
      },
      renderTo: ref.current,
      ...options,
    });

    return () => {
      chart.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options]);

  return (
    <div id={id} className="relative flex flex-col">
      <div ref={ref} />
    </div>
  );
}
