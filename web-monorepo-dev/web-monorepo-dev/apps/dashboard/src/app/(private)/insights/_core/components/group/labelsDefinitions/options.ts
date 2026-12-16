import {
  CalculatedLiquidLineCktBasedLabelKeys,
  CalculatedSuctionLineValuesCktBasedLabelKeys,
  DeviceStateBasedValueKey,
  RuleValueEquipmentInfoValueKey,
  RuleValueTargetValueKey,
  TelemetryCalculatedKeys,
  TelemetryDataCircuits,
  TelemetryDataCktBasedLabelsKeys,
  TelemetryDataNumberKeys,
  TelemetryDataPhaseBasedLabelsKeys,
} from "@nclarityai/contracts";

export const calculatedValueOptions: {
  label: string;
  value: TelemetryCalculatedKeys[number];
}[] = [
  { value: "callForCool", label: "Call for Cool" },
  { value: "callForHeat", label: "Call for Heat" },
  { value: "SLCSuperHeat-1", label: "Superheat" },
  { value: "LLCSubCooling-1", label: "Subcool" },
  { value: "SLCSatTemp-1", label: "Suction Line Sat. Temp." },
  { value: "LLCSatTemp-1", label: "Liquid Line Sat. Temp." },
  { value: "deltaT", label: "ΔT" },
  { value: "deltaH", label: "ΔH" },
  { value: "oawb", label: "Outdoor Air Wet Bulb" },
  { value: "rawb", label: "Return Air Wet Bulb" },
  { value: "sawb", label: "Supply Air Wet Bulb" },
  { value: "estAirflow", label: "Airflow" },
  { value: "totalEstAirflow", label: "Total Estimated Airflow" },
  { value: "kBtuhTotal", label: "kBTUH Total" },
  { value: "kBtuhSensible", label: "kBTUHSensible" },
  { value: "kBtuhLatent", label: "kBTUHLatent" },
  { value: "cop", label: "COP" },
  { value: "eer", label: "EER" },
  { value: "kWatt", label: "kWatt" },
  { value: "oapercent", label: "Outdoor Air Percent" },
  { value: "rapercent", label: "Return Air Percent" },
  { value: "isOccupied", label: "Occupied" },
  { value: "isUnoccupied", label: "Unoccupied" },
];

export const cktBasedLabels: (
  | TelemetryDataCktBasedLabelsKeys
  | CalculatedLiquidLineCktBasedLabelKeys
  | CalculatedSuctionLineValuesCktBasedLabelKeys
)[] = [
  "llpc",
  "lltc",
  "sltc",
  "spc",
  "SLCSuperHeat",
  "LLCSubCooling",
  "SLCSatTemp",
  "LLCSatTemp",
];
export const phaseBasedLabels: TelemetryDataPhaseBasedLabelsKeys[] = [
  "volts",
  "amps",
];

export const circuitOptions: {
  label: string;
  value: TelemetryDataCircuits;
}[] = [
  {
    label: "Circuit 1",
    value: 1,
  },
  {
    label: "Circuit 2",
    value: 2,
  },
  {
    label: "Circuit 3",
    value: 3,
  },
  {
    label: "Circuit 4",
    value: 4,
  },
];

export const phaseOptions = [
  {
    label: "Line 1",
    value: "1",
  },
  {
    label: "Line 2",
    value: "2",
  },
  {
    label: "Line 3",
    value: "3",
  },
  {
    label: "All Lines",
    value: "all",
  },
  {
    label: "Any Line",
    value: "any",
  },
];

export const telemetryLabels: {
  label: string;
  value: Omit<TelemetryDataNumberKeys, "to">[number];
}[] = [
  { value: "oadb-1", label: "Outdoor Air Dry Bulb" },
  { value: "oarh-1", label: "Outdoor Air Relative Humidity" },
  { value: "radb-1", label: "Return Air Dry Bulb" },
  { value: "rarh-1", label: "Return Air Relative Humidity" },
  { value: "sadb-1", label: "Supply Air Dry Bulb" },
  { value: "sarh-1", label: "Supply Air Relative Humidity" },
  { value: "llpc-1", label: "Liquid Line Pressure" },
  { value: "lltc-1", label: "Liquid Line Temperature" },
  { value: "spc-1", label: "Suction Line Pressure" },
  { value: "sltc-1", label: "Suction Line Temperature" },
  { value: "tw", label: "Tw" },
  { value: "ty", label: "Ty" },
  { value: "watts", label: "Watts" },
  { value: "volts-1", label: "Volts" },
  { value: "amps-1", label: "Current" },
  { value: "pf", label: "Power Factor" },
  { value: "pc", label: "Pump Command" },
  { value: "wrt", label: "Chiller Water Return Temperature" },
  { value: "wrp", label: "Chiller Water Return Pressure" },
  { value: "wst", label: "Chiller Water Supply Temperature" },
  { value: "wsp", label: "Chiller Water Supply Pressure" },
  { value: "ort", label: "Oil Return Temperature" },
  { value: "ost", label: "Oil Supply Temperature" },
  { value: "orp", label: "Oil Return Pressure" },
  { value: "osp", label: "Oil Supply Pressure" },
  { value: "madb-1", label: "Mixed Air Dry Bulb" },
  { value: "marh-1", label: "Mixed Air Relative Humidity" },
];

export const specialTelemetryLabels: {
  label: string;
  value: TelemetryDataNumberKeys[number];
}[] = [
  { value: "volts-any", label: "Volts On Any Line" },
  { value: "volts-all", label: "Volts On All Lines" },
  { value: "amps-any", label: "Any Current Line" },
  { value: "amps-all", label: "All Current Lines" },
];

export const telemetryDerivedStateOptions: {
  label: string;
  value: DeviceStateBasedValueKey;
}[] = [
  {
    label: "Time In Cool",
    value: "timeInCooling",
  },
  {
    label: "Time In Heat",
    value: "timeInHeating",
  },
  {
    label: "Time Offline",
    // TODO: drop this cast once @nclarityai/contracts is bumped past 1.6.0
    // with "timeOffline" added to DeviceStateBasedValueKeys.
    value: "timeOffline" as DeviceStateBasedValueKey,
  },
];

export const equipmentInfoOptions: {
  label: string;
  value: RuleValueEquipmentInfoValueKey;
}[] = [
  { label: "System Type", value: "systemType" },
  { label: "Indoor Metering Device", value: "meteringDeviceType" },
  { label: "Heating Capacity", value: "targetSuperheat" },
  { label: "System Tonnage", value: "nominalTonnage" },
  { label: "Blower Type", value: "blowerType" },
  { label: "Type of Furnace Unit", value: "FurnaceType" },
  { label: "Condenser Phase", value: "condenserPhase" },
  { label: "Condenser Nominal Voltage", value: "condenserNominalVoltage" },
  { label: "Refrigerant Type", value: "refrigerantType" },
];

export const targetPressureOptions: {
  label: string;
  value: RuleValueTargetValueKey;
}[] = [
  { value: "targetSuctionPressureLow", label: "Suction Pressure Low" },
  { value: "targetSuctionPressureHigh", label: "Suction Pressure High" },
  { value: "targetLiquidPressureLow", label: "Liquid Pressure Low" },
  { value: "targetLiquidPressureHigh", label: "Liquid Pressure High" },
  { value: "targetSuperheatLow", label: "Superheat Low" },
  { value: "targetSuperheatHigh", label: "Superheat High" },
  { value: "targetSubcoolLow", label: "Subcool Low" },
  { value: "targetSubcoolHigh", label: "Subcool High" },
  { value: "targetAmperageLow", label: "Amperage Low" },
  { value: "targetAmperageHigh", label: "Amperage High" },
];

export const allOptionsLabels = [
  ...calculatedValueOptions,
  ...telemetryLabels,
  ...telemetryDerivedStateOptions,
  ...equipmentInfoOptions,
  ...targetPressureOptions,
  ...specialTelemetryLabels,
];
