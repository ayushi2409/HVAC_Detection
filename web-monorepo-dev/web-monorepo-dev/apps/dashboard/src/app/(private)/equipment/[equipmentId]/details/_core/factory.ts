import { TelemetryCalculatedKeys } from "@nclarityai/contracts";

import { MeasuresRecord } from "./types";

export default function buildChartData() {
  return [];
}

export type ChartItem = {
  color: string;
  label: string;
  value:
    | keyof MeasuresRecord
    | "kbtuhTotal"
    | "kbtuhSensible"
    | "kbtuhLatent"
    | "kwatts";
};

export type ChartDeltaItem = {
  color: string;
  label: string;
  name: "deltaT" | "deltaH";
  value: "deltaTf" | "deltaHf";
};

export type ChartMapperConstant = {
  air: {
    airDelta: ChartDeltaItem[];
    airFlow: ChartItem[];
  };
  electric: ChartItem[];
  vapor: ChartItem[];
  refrigerantCycle: ChartItem[];
  vaporCalculatedValues: TelemetryCalculatedKeys[];
  chillerWaterLoop: ChartItem[];
  chillerAirChart: ChartItem[];
  chillerElectric: ChartItem[];
};

export const CHARTS_MAPPING: ChartMapperConstant = {
  vapor: [
    { label: "Superheat 1", value: "SLCSuperHeat-1", color: "#692398" },
    { label: "Superheat 2", value: "SLCSuperHeat-2", color: "#593398" },
    { label: "Superheat 3", value: "SLCSuperHeat-3", color: "#494398" },
    { label: "Superheat 4", value: "SLCSuperHeat-4", color: "#395398" },
    { label: "Subcool 1", value: "LLCSubCooling-1", color: "#EB0877" },
    { label: "Subcool 2", value: "LLCSubCooling-2", color: "#DB1888" },
    { label: "Subcool 3", value: "LLCSubCooling-3", color: "#CB2899" },
    { label: "Subcool 4", value: "LLCSubCooling-4", color: "#BB38AA" },
    { label: "Suction Sat. Temp 1", value: "SLCSatTemp-1", color: "#5CA793" },
    { label: "Suction Sat. Temp 2", value: "SLCSatTemp-2", color: "#5C9793" },
    { label: "Suction Sat. Temp 3", value: "SLCSatTemp-3", color: "#5C8793" },
    { label: "Suction Sat. Temp 4", value: "SLCSatTemp-4", color: "#5C7793" },
    { label: "Liquid Sat. Temp 1", value: "LLCSatTemp-1", color: "#72F140" },
    { label: "Liquid Sat. Temp 2", value: "LLCSatTemp-2", color: "#72D140" },
    { label: "Liquid Sat. Temp 3", value: "LLCSatTemp-3", color: "#72B140" },
    { label: "Liquid Sat. Temp 4", value: "LLCSatTemp-4", color: "#729140" },
    { label: "Liquid Temperature 1", value: "lltc-1", color: "#BE3025" },
    { label: "Liquid Temperature 2", value: "lltc-2", color: "#9C3025" },
    { label: "Liquid Temperature 3", value: "lltc-3", color: "#7A3025" },
    { label: "Liquid Temperature 4", value: "lltc-4", color: "#593025" },
    { label: "Suction Temperature 1", value: "sltc-1", color: "#A2B86C" },
    { label: "Suction Temperature 2", value: "sltc-2", color: "#91B86C" },
    { label: "Suction Temperature 3", value: "sltc-3", color: "#80B86C" },
    { label: "Suction Temperature 4", value: "sltc-4", color: "#6FB86C" },
    { label: "Liquid Pressure 1", value: "llpc-1", color: "#1395BA" },
    { label: "Liquid Pressure 2", value: "llpc-2", color: "#13959F" },
    { label: "Liquid Pressure 3", value: "llpc-3", color: "#13958E" },
    { label: "Liquid Pressure 4", value: "llpc-4", color: "#13957D" },
    { label: "Suction Pressure 1", value: "spc-1", color: "#EBC844" },
    { label: "Suction Pressure 2", value: "spc-2", color: "#DAC844" },
    { label: "Suction Pressure 3", value: "spc-3", color: "#C0C844" },
    { label: "Suction Pressure 4", value: "spc-4", color: "#AFC844" },
  ],
  air: {
    airFlow: [
      { label: "Airflow", value: "estAirflow", color: "#F3425D" },
      { label: "Outdoor Air Dry Bulb", value: "oadb-1", color: "#EAC750" },
      {
        label: "Outdoor Air Relative Humidity",
        value: "oarh-1",
        color: "#692398",
      },
      { label: "Outdoor Air Wet Bulb", value: "oawb", color: "#BE3025" },
      { label: "Supply Air Wet Bulb", value: "sawb", color: "#A2B86C" },
      { label: "Return Air Wet Bulb", value: "rawb", color: "#72F140" },
      {
        label: "Return Air Relative Humidity",
        value: "rarh-1",
        color: "#AF355E",
      },
      { label: "Return Air Dry Bulb", value: "radb-1", color: "#395398" },
      {
        label: "Supply Air Relative Humidity",
        value: "sarh-1",
        color: "#EBC844",
      },
      { label: "Supply Air Dry Bulb", value: "sadb-1", color: "#7A3025" },
      { label: "OA%", value: "oapercent", color: "#AFC844" },
      { label: "RA%", value: "rapercent", color: "#C0C844" },
      { label: "Mixed Air Dry Bulb", value: "madb-1", color: "#13959F" },

      {
        label: "Thermostat Temperature",
        value: "thermostat_spaceTemp",
        color: "#0000ff",
      },
      {
        label: "Thermostat Humidity",
        value: "thermostat_humidity",
        color: "#692398",
      },
      {
        label: "Thermostat Cool Setting",
        value: "thermostat_coolSetting",
        color: "#41a1ff",
      },
      {
        label: "Thermostat Heat Setting",
        value: "thermostat_heatSetting",
        color: "#ff0000",
      },
      {
        label: "Mixed Air Relative Humidity",
        value: "marh-1",
        color: "#13958E",
      },
      { label: "Mixed Air Wet Bulb", value: "mawb", color: "#5C7793" },
    ],
    airDelta: [
      {
        label: "ΔT",
        name: "deltaT",
        value: "deltaTf",
        color: "#5CA793",
      },
      {
        label: "ΔH",
        name: "deltaH",
        value: "deltaHf",
        color: "#1395BA",
      },
    ],
  },
  electric: [
    { label: "kBTUH Total", value: "kbtuhTotal", color: "#EAC750" },
    { label: "kBTUH Sensible", value: "kbtuhSensible", color: "#AF355E" },
    { label: "kBTUH Latent", value: "kbtuhLatent", color: "#BE3025" },
    { label: "COP", value: "cop", color: "#692398" },
    { label: "EER", value: "eer", color: "#5CA793" },
    { label: "BTU %", value: "adjustedBTUPercent", color: "#1395BA" },
    { label: "Voltage 1", value: "volts-1", color: "#A2B86C" },
    { label: "Voltage 2", value: "volts-2", color: "#92B86C" },
    { label: "Voltage 3", value: "volts-3", color: "#82B86C" },
    { label: "Current Line 1", value: "amps-1", color: "#EB0877" },
    { label: "Current Line 2", value: "amps-2", color: "#DB1888" },
    { label: "Current Line 3", value: "amps-3", color: "#CB2899" },
    { label: "kWatt", value: "kwatts", color: "#72F140" },
    { label: "Power Factor", value: "pf", color: "#F3425D" },
  ],
  refrigerantCycle: [
    { label: "Liquid Line Pressure 1", value: "llpc-1", color: "#E74C3C" },
    { label: "Liquid Line Pressure 2", value: "llpc-2", color: "#D74C3C" },
    { label: "Liquid Line Pressure 3", value: "llpc-3", color: "#C74C3C" },
    { label: "Suction Pressure 1", value: "spc-1", color: "#3498DB" },
    { label: "Suction Pressure 2", value: "spc-2", color: "#2498DB" },
    { label: "Suction Pressure 3", value: "spc-3", color: "#1498DB" },
    { label: "Liquid Line Temp 1", value: "lltc-1", color: "#F39C12" },
    { label: "Liquid Line Temp 2", value: "lltc-2", color: "#E39C12" },
    { label: "Liquid Line Temp 3", value: "lltc-3", color: "#D39C12" },
    { label: "Suction Line Temp 1", value: "sltc-1", color: "#27AE60" },
    { label: "Suction Line Temp 2", value: "sltc-2", color: "#17AE60" },
    { label: "Suction Line Temp 3", value: "sltc-3", color: "#07AE60" },
    { label: "Superheat 1", value: "SLCSuperHeat-1", color: "#692398" },
    { label: "Superheat 2", value: "SLCSuperHeat-2", color: "#593398" },
    { label: "Superheat 3", value: "SLCSuperHeat-3", color: "#494398" },
    { label: "Superheat 4", value: "SLCSuperHeat-4", color: "#395398" },
    { label: "Subcool 1", value: "LLCSubCooling-1", color: "#EB0877" },
    { label: "Subcool 2", value: "LLCSubCooling-2", color: "#DB1888" },
    { label: "Subcool 3", value: "LLCSubCooling-3", color: "#CB2899" },
    { label: "Subcool 4", value: "LLCSubCooling-4", color: "#BB38AA" },
    { label: "Suction Sat. Temp 1", value: "SLCSatTemp-1", color: "#5CA793" },
    { label: "Suction Sat. Temp 2", value: "SLCSatTemp-2", color: "#5C9793" },
    { label: "Suction Sat. Temp 3", value: "SLCSatTemp-3", color: "#5C8793" },
    { label: "Suction Sat. Temp 4", value: "SLCSatTemp-4", color: "#5C7793" },
    { label: "Liquid Sat. Temp 1", value: "LLCSatTemp-1", color: "#72F140" },
    { label: "Liquid Sat. Temp 2", value: "LLCSatTemp-2", color: "#72D140" },
    { label: "Liquid Sat. Temp 3", value: "LLCSatTemp-3", color: "#72B140" },
    { label: "Liquid Sat. Temp 4", value: "LLCSatTemp-4", color: "#729140" },
  ],
  vaporCalculatedValues: [
    "LLCSatTemp-1",
    "SLCSatTemp-1",
    "LLCSubCooling-1",
    "SLCSuperHeat-1",
  ],
  chillerWaterLoop: [
    {
      label: "Chiller Water Return Temperature",
      value: "wrt",
      color: "#692398",
    },
    { label: "Chiller Water Return Pressure", value: "wrp", color: "#5CA793" },
    {
      label: "Chiller Water Supply Temperature",
      value: "wst",
      color: "#1395BA",
    },
    { label: "Chiller Water Supply Pressure", value: "wsp", color: "#A2B86C" },
    // oil loop
    { label: "Oil Return Temperature", value: "ort", color: "#07AE60" },
    { label: "Oil Return Pressure", value: "orp", color: "#1498DB" },
    { label: "Oil Supply Temperature", value: "ost", color: "#7A3025" },
    { label: "Oil Supply Pressure", value: "osp", color: "#C74C3C" },
  ],
  chillerAirChart: [
    { label: "Outdoor Air Dry Bulb", value: "oadb-1", color: "#EAC750" },
    {
      label: "Outdoor Air Relative Humidity",
      value: "oarh-1",
      color: "#692398",
    },
  ],
  chillerElectric: [
    { label: "Voltage 1", value: "volts-1", color: "#A2B86C" },
    { label: "Voltage 2", value: "volts-2", color: "#92B86C" },
    { label: "Voltage 3", value: "volts-3", color: "#82B86C" },
    { label: "Current Line 1", value: "amps-1", color: "#EB0877" },
    { label: "Current Line 2", value: "amps-2", color: "#DB1888" },
    { label: "Current Line 3", value: "amps-3", color: "#CB2899" },
    { label: "kWatt", value: "kwatts", color: "#72F140" },
    { label: "Power Factor", value: "pf", color: "#F3425D" },
  ],
};
