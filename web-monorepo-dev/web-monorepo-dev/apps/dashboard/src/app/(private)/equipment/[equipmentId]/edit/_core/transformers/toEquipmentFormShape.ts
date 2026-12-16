import {
  AlertConfigurationPoints,
  EquipmentInfoCondenserPhase,
  EquipmentInfoSystemType,
  SystemProfile,
  xEquipmentProfiles,
} from "@nclarityai/contracts";
import { DateTime } from "luxon";

import {
  defaultAlertsConfiguration,
  defaultEquipmentFormShape,
} from "@/app/(private)/equipment/[equipmentId]/edit/_core/context/defaults";
import { EquipmentProfileInputFormShape } from "@/app/(private)/equipment/[equipmentId]/edit/_core/validations";
import { CTRange } from "@/app/(private)/equipment/_core/service.client";
import { replaceNullWithUndefined } from "@/core/helpers/replaceNullWithUndefined";
import { replaceTempRiseWithUndefined } from "@/core/helpers/replaceTempRiseWithUndefined";
import { ALLOWED_INSIGHT_PARAMETERS } from "@/core/queries/equipmentProfile.queries";

export function transformToEquipmentFormShape(params: {
  // Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.
  equipmentConfig: xEquipmentProfiles.EquipmentProfile & {
    ctRange: keyof typeof CTRange;
    serialNumber: string;
  };
  equipmentId: string;
  deviceId: string;
}): EquipmentProfileInputFormShape {
  const { equipmentConfig, equipmentId, deviceId } = params;

  const isDefaultProfile = equipmentConfig.isDefault;

  if (isDefaultProfile) {
    return {
      ...defaultEquipmentFormShape,
      equipmentInfo: {
        ...defaultEquipmentFormShape.equipmentInfo,
        equipmentId: equipmentId,
      },
      isDefaultProfile,
    };
  }

  const profile = equipmentConfig as xEquipmentProfiles.EquipmentProfile & {
    ctRange: keyof typeof CTRange;
    serialNumber: string;
  };

  const equipmentInfo = profile.data
    .equipmentInfo as xEquipmentProfiles.PackagedEquipmentInfo;

  const equipmentInfoSystem =
    equipmentInfo.System as xEquipmentProfiles.PackageSystemsEquipmentInfoSystem;

  const alertConfig =
    profile.data.alertConfiguration && profile.data.alertConfiguration.length
      ? profile.data.alertConfiguration
      : defaultAlertsConfiguration;

  const payload: EquipmentProfileInputFormShape = {
    systemInformation: transformToSystemInformationShape(profile.systemProfile),
    equipmentInfo: {
      equipmentId: equipmentId,
      kind: equipmentInfo.kind ?? xEquipmentProfiles.ProfileDataKind.Packaged,
      System: {
        frequency: profile.data.equipmentInfo?.System
          ?.frequency as unknown as xEquipmentProfiles.EquipmentInfoSystemFrequency,
        includes: equipmentInfoSystem.includes,
        furnaceUnitType: equipmentInfoSystem.furnaceUnitType,
        systemType:
          equipmentInfoSystem.systemType as EquipmentInfoSystemType.Package,
        Name: profile.data.equipmentInfo?.System?.Name ?? deviceId,
        nominalTonnage: equipmentInfoSystem.nominalTonnage?.toString() ?? "",
        ratedAirflow: equipmentInfoSystem.ratedAirflow?.toString(),
        ratedCapacity: equipmentInfoSystem.ratedCapacity?.toString() ?? "",
        blowerType:
          equipmentInfoSystem.blowerType ??
          ("" as xEquipmentProfiles.EquipmentInfoBlowerType),
        blowerVoltage:
          (
            profile.data.equipmentInfo
              ?.System as unknown as xEquipmentProfiles.PackageSystemsEquipmentInfoSystem
          )?.blowerVoltage ??
          ("" as xEquipmentProfiles.EquipmentInfoCondenserNominalVoltage),
      },
      Furnace: {
        NominalVoltage:
          equipmentInfo.Furnace?.NominalVoltage ??
          ("" as xEquipmentProfiles.EquipmentInfoCondenserNominalVoltage),
        Phase:
          equipmentInfo.Furnace?.Phase ??
          ("" as xEquipmentProfiles.EquipmentInfoCondenserPhase),
        tempRise: {
          value1: equipmentInfo.Furnace?.tempRise?.value1?.toString() ?? "",
          value2: equipmentInfo.Furnace?.tempRise?.value2?.toString() ?? "",
        },
        ratedOutput: equipmentInfo.Furnace?.ratedOutput?.toString(),
      },
      Condenser: {
        NominalVoltage: equipmentInfo.Condenser?.NominalVoltage,
        Phase: equipmentInfo.Condenser?.Phase,
        Manufacturer: equipmentInfo.Condenser?.Manufacturer,
        ModelNumber: equipmentInfo.Condenser?.ModelNumber,
        SerialNumber: equipmentInfo.Condenser?.SerialNumber,
        location: equipmentInfo.Condenser?.location,
      },
    },
    // alert configuration is still in use and this used
    // to override the default tolerance values for the calculated
    // target values used in the custom insights
    alertConfiguration:
      // this filter needs to be done because there were some
      // values we removed from the alert configuration
      // in the new custom insights and some equipment profiles
      // still have those values in their alert configuration
      alertConfig?.filter((item) =>
        ALLOWED_INSIGHT_PARAMETERS.includes(
          item.point as AlertConfigurationPoints,
        ),
      ),
    oaSensorOptional: equipmentConfig.oaSensorOptional ? "weather" : "sensors",
    voltsSensorOptional: equipmentConfig.voltsSensorOptional
      ? "voltage"
      : "sensors",
    isDefaultProfile,
    ts_inservice: DateTime.fromISO(
      (equipmentConfig as xEquipmentProfiles.EquipmentProfile)
        .inServiceDate as unknown as string,
    )
      ?.toMillis()
      .toString(),
    ctRange: profile.ctRange,
    serialNumber: profile.serialNumber, // Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.
  };

  const payloadWithUndefinedValues = replaceNullWithUndefined(payload);
  const tempRiseReplaced = {
    ...payloadWithUndefinedValues,
    equipmentInfo: {
      ...payloadWithUndefinedValues?.equipmentInfo,
      Furnace: {
        ...payloadWithUndefinedValues?.equipmentInfo?.Furnace,
        tempRise: replaceTempRiseWithUndefined(
          payloadWithUndefinedValues?.equipmentInfo?.Furnace?.tempRise,
        ),
      },
    },
  };

  const phasesMapped = {
    ...tempRiseReplaced,
    equipmentInfo: {
      ...tempRiseReplaced?.equipmentInfo,
      Condenser: {
        ...tempRiseReplaced?.equipmentInfo?.Condenser,
        Phase: (() => {
          switch (tempRiseReplaced?.equipmentInfo?.Condenser?.Phase) {
            // @ts-expect-error - in the past, we used to store this value as string
            case "1Phase":
            case EquipmentInfoCondenserPhase.SinglePhase:
              return EquipmentInfoCondenserPhase.SinglePhase;

            // @ts-expect-error - in the past, we used to store this value as string
            case "3Phase":
            case EquipmentInfoCondenserPhase.ThreePhase:
              return EquipmentInfoCondenserPhase.ThreePhase;

            default:
              return EquipmentInfoCondenserPhase.ThreePhase;
          }
        })(),
      },
      Furnace: {
        ...tempRiseReplaced?.equipmentInfo?.Furnace,
        Phase: (() => {
          switch (tempRiseReplaced?.equipmentInfo?.Furnace?.Phase) {
            // @ts-expect-error - in the past, we used to store this value as string
            case "1Phase":
            case EquipmentInfoCondenserPhase.SinglePhase:
              return EquipmentInfoCondenserPhase.SinglePhase;

            // @ts-expect-error - in the past, we used to store this value as string
            case "3Phase":
            case EquipmentInfoCondenserPhase.ThreePhase:
              return EquipmentInfoCondenserPhase.ThreePhase;

            default:
              return EquipmentInfoCondenserPhase.ThreePhase;
          }
        })(),
      },
    },
  } as EquipmentProfileInputFormShape;

  return structuredClone(phasesMapped);
}

function transformSystemProfileValueToFlatValue<T extends string>(
  value: unknown,
): T {
  if (Array.isArray(value)) {
    const internalValue = value[0];

    return internalValue?.toString() as T;
  }

  if (value === null || value === undefined) {
    return undefined as unknown as T;
  }

  if (typeof value === "string") {
    return value as T;
  }

  return value.toString() as T;
}

export function transformToSystemInformationShape(
  systemProfile?:
    | SystemProfile
    | (xEquipmentProfiles.SystemProfile & {
        _id?: string;
      }),
): EquipmentProfileInputFormShape["systemInformation"] {
  const transformed = {
    isDefault: systemProfile?.isDefault ?? false,
    id: systemProfile?.id ?? systemProfile?._id ?? "",
    _id: systemProfile?._id ?? "",
    refrigerantId: systemProfile?.refrigerantId?.toString() ?? "",
    condenserDTDCTOA: transformSystemProfileValueToFlatValue(
      systemProfile?.condenserDTDCTOA,
    ),
    headPressureControlId: transformSystemProfileValueToFlatValue(
      systemProfile?.headPressureControlId,
    ),
    minCondTemperature: transformSystemProfileValueToFlatValue(
      systemProfile?.minCondTemperature,
    ),
    minCondPressure: transformSystemProfileValueToFlatValue(
      systemProfile?.minCondPressure,
    ),
    pressureDifferential: transformSystemProfileValueToFlatValue(
      systemProfile?.pressureDifferential,
    ),
    boxTemperature: transformSystemProfileValueToFlatValue(
      systemProfile?.boxTemperature,
    ),
    compressorCount: transformSystemProfileValueToFlatValue(
      systemProfile?.compressorCount,
    ),
    condenserEfficiencyValue: transformSystemProfileValueToFlatValue(
      systemProfile?.condenserEfficiencyValue,
    ),
    evaporatorEfficiencyValue: transformSystemProfileValueToFlatValue(
      systemProfile?.evaporatorEfficiencyValue,
    ),
    meteringDeviceType: transformSystemProfileValueToFlatValue(
      systemProfile?.meteringDeviceType,
    ),
    profileName: systemProfile?.profileName ?? "",
    systemType: transformSystemProfileValueToFlatValue(
      systemProfile?.systemType,
    ),
  };

  return transformed as EquipmentProfileInputFormShape["systemInformation"];
}
