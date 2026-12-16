"use client";

import { makeHumanReadableString } from "@nclarity/shared";
import {
  SystemProfileSystemType,
  xEquipmentProfiles,
} from "@nclarityai/contracts";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { systemProfilesQueryKeys } from "@/app/(private)/equipment/[equipmentId]/edit/_core/queryKeys";
import { transformToSystemInformationShape } from "@/app/(private)/equipment/[equipmentId]/edit/_core/transformers/toEquipmentFormShape";
import SystemProfileService from "@/core/services/systemProfile.service";
import { useFetchRefrigerantsList } from "../hooks/useRefrigerantsList";
import { EquipmentProfileInputFormShape } from "../validations";

function narrowSystemProfile(
  systemProfile: unknown,
): systemProfile is xEquipmentProfiles.SystemProfile {
  return Object.prototype.hasOwnProperty.call(systemProfile, "profileName");
}

function getInitialData(
  systemProfile: EquipmentProfileInputFormShape["systemInformation"],
): xEquipmentProfiles.SystemProfile[] {
  if (narrowSystemProfile(systemProfile)) {
    return [
      {
        ...systemProfile,
        id: systemProfile._id ?? "",
        profileName: systemProfile.profileName ?? "Select one",
      },
    ];
  }

  return [];
}

export function useSystemInformationGeneralSectionHook() {
  const { setValue, getValues, formState } =
    useFormContext<EquipmentProfileInputFormShape>();
  const initialDataArray = getInitialData(getValues("systemInformation") ?? {});
  const lastSystemProfileSelected = useRef<string>();

  const systemProfilesQuery = useQuery({
    queryKey: [...systemProfilesQueryKeys.list],
    queryFn: () => SystemProfileService.getAllProfiles(),
    initialData: initialDataArray,
    select: (response) => {
      const newResponse: xEquipmentProfiles.SystemProfile[] =
        structuredClone(response);

      if (
        !initialDataArray[0]?.isDefault &&
        response.find((item) => item.id === initialDataArray[0].id) ===
          undefined
      ) {
        newResponse.push(...initialDataArray);
      }

      return newResponse.filter((item) => item.id !== "");
    },
  });
  const refrigerantListQuery = useFetchRefrigerantsList();

  const profileNameUpdater = () => {
    const [
      condenserEfficiencyValue = "",
      systemType = "",
      refrigerantId = "",
      meteringDeviceType = "",
    ] = getValues([
      "systemInformation.condenserEfficiencyValue",
      "systemInformation.systemType",
      "systemInformation.refrigerantId",
      "systemInformation.meteringDeviceType",
    ]);
    const selectedRefrigerant = refrigerantListQuery.data?.find(
      (item) => item.refrigerantId.toString() === refrigerantId,
    );

    const profile = `${
      condenserEfficiencyValue &&
      `${makeHumanReadableString(condenserEfficiencyValue)}, `
    }${systemType && `${makeHumanReadableString(systemType)}, `}${
      selectedRefrigerant
        ? `${makeHumanReadableString(selectedRefrigerant.name)}, `
        : ""
    }${meteringDeviceType && `${makeHumanReadableString(meteringDeviceType)}`}`;

    setValue("systemInformation.profileName", profile);
    setValue("systemInformation.id", "custom");
    setValue("systemInformation._id", "custom");
    setValue("systemInformation.isDefault", false);
  };

  const onProfileChange = (newProfileId: string | number) => {
    const selectedSystemProfile = systemProfilesQuery.data?.find(
      (item) => newProfileId === item.id,
    );

    if (selectedSystemProfile) {
      lastSystemProfileSelected.current = `${selectedSystemProfile.id}`;
      const systemInformation = transformToSystemInformationShape(
        selectedSystemProfile,
      );

      setValue("systemInformation", systemInformation, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: formState.isSubmitted && !formState.isValid,
      });

      return;
    }

    // if the profile wasn't found on the query
    // is because it's a custom profile
    lastSystemProfileSelected.current = "custom";
    setValue("systemInformation.id", "custom");
  };

  const systemTypeWatched = useWatch<EquipmentProfileInputFormShape>({
    name: "systemInformation.systemType",
  });
  const isHeatPump = useMemo(() => {
    return systemTypeWatched === SystemProfileSystemType.HeatPump;
  }, [systemTypeWatched]);

  return {
    systemProfiles: systemProfilesQuery,
    onProfileChange,
    isHeatPump,
    profileNameUpdater,
  };
}
