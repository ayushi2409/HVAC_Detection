import {
  AlertConfiguration,
  AlertConfigurationPoints,
  EquipmentInfoIncludes,
  EquipmentInfoSystemType,
  FurnaceUnitType,
} from "@nclarityai/contracts";

import { EquipmentProfileInputFormShape } from "@/app/(private)/equipment/[equipmentId]/edit/_core/validations";

export const defaultSystemProfileConfiguration = {
  id: undefined,
  profileId: undefined,
  profileName: undefined,
  systemType: undefined,
  meteringDeviceType: undefined,
  refrigerantId: undefined,
  headPressureControlId: undefined,
  condenserEfficiencyValue: undefined,
  evaporatorEfficiencyValue: undefined,
  compressorCount: undefined,
  /**
   * default value selected from profile id 90005 from the api
   * @see https://github.com/nClarity/backend/blob/dev/apps/api/src/core/entities/system-profile/defaults.ts#L151
   */
  applicationRefrigerationId: "-1",
  /**
   * default value selected from profile id 90005 from the api
   * @see https://github.com/nClarity/backend/blob/dev/apps/api/src/core/entities/system-profile/defaults.ts#L151
   */
  customCondenser: false,
  /**
   * default value selected from profile id 90005 from the api
   * @see https://github.com/nClarity/backend/blob/dev/apps/api/src/core/entities/system-profile/defaults.ts#L151
   */
  boxTemperature: undefined,
  /**
   * default value selected from profile id 90005 from the api
   * @see https://github.com/nClarity/backend/blob/dev/apps/api/src/core/entities/system-profile/defaults.ts#L151
   */
  condenserDTDCTOA: undefined,
  /**
   * default value selected from profile id 90005 from the api
   * @see https://github.com/nClarity/backend/blob/dev/apps/api/src/core/entities/system-profile/defaults.ts#L151
   */
  heatingMode: false,
  /**
   * default value selected from profile id 90005 from the api
   * @see https://github.com/nClarity/backend/blob/dev/apps/api/src/core/entities/system-profile/defaults.ts#L151
   */
  evaporatorCount: "1",
  /**
   * default value selected from profile id 90005 from the api
   * @see https://github.com/nClarity/backend/blob/dev/apps/api/src/core/entities/system-profile/defaults.ts#L151
   */
  targetSubCooling: "0",
  /**
   * default value selected from profile id 90005 from the api
   * @see https://github.com/nClarity/backend/blob/dev/apps/api/src/core/entities/system-profile/defaults.ts#L151
   */
  targetSystemSubCooling: "0",
  _id: undefined,
} as unknown as EquipmentProfileInputFormShape["systemInformation"];

export const defaultEquipmentInfoConfiguration = {
  equipmentId: "",
  System: {
    systemType: EquipmentInfoSystemType.Package,
    nominalTonnage: "10",
    ratedCapacity: "120000",
    includes: EquipmentInfoIncludes.Furnace,
    furnaceUnitType: FurnaceUnitType.Gas,
    Name: undefined,
    frequency: undefined,
  },
  Furnace: undefined,
  Condenser: undefined,
  kind: "Packaged",
};

export const defaultAlertsConfiguration: AlertConfiguration[] = [
  { point: AlertConfigurationPoints.spc, recommended: 6, current: 5 },
  { point: AlertConfigurationPoints.llpc, recommended: 12, current: 7 },
  { point: AlertConfigurationPoints.tsh, recommended: 9, current: 9 },
  { point: AlertConfigurationPoints.tsc, recommended: 5, current: 5 },
  { point: AlertConfigurationPoints.amps, recommended: 2, current: 2 },
];

export const defaultEquipmentFormShape = {
  equipmentInfo: defaultEquipmentInfoConfiguration,
  systemInformation: defaultSystemProfileConfiguration,
  alertConfiguration: defaultAlertsConfiguration,
  oaSensorOptional: "sensors",
  voltsSensorOptional: "sensors",
  hasData: false,
  isDefaultProfile: false,
  ts_inservice: undefined,
} as unknown as EquipmentProfileInputFormShape;
