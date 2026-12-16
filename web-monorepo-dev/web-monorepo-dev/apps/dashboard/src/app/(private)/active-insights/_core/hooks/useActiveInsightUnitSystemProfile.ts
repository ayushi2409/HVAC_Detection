"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { mapSystemProfileRows } from "@/app/(private)/active-insights/_core/mapSystemProfileRows";
import { useFetchRefrigerantsList } from "@/app/(private)/equipment/[equipmentId]/edit/_core/hooks/useRefrigerantsList";
import { getEquipmentProfileQueryDefinition } from "@/app/(private)/equipment/_core/queryDefinitions";
import EquipmentService, {
  TagCategory,
} from "@/app/(private)/equipment/_core/service.client";
import { pulsesKeys } from "@/core/factories/queryKeys.factory";

export function useActiveInsightUnitSystemProfile({
  equipmentId,
  equipmentProfileId,
  enabled,
}: {
  equipmentId: string;
  equipmentProfileId: string;
  enabled: boolean;
}) {
  const canFetch =
    enabled && Boolean(equipmentId) && Boolean(equipmentProfileId);

  const profileQuery = useQuery({
    ...getEquipmentProfileQueryDefinition(equipmentProfileId),
    enabled: canFetch,
  });

  const tagsQuery = useQuery({
    queryKey: [...pulsesKeys.tags(equipmentId), "raw"],
    queryFn: () =>
      EquipmentService.getAllTagsByEquipmentId({
        equipmentId,
      }),
    enabled: canFetch,
  });

  const refrigerantsQuery = useFetchRefrigerantsList();

  const areaServedDescriptions = useMemo(() => {
    const tags = tagsQuery.data ?? [];

    return tags
      .filter((tag) => tag.category === TagCategory.AreaServed)
      .map((tag) => tag.description)
      .filter(Boolean);
  }, [tagsQuery.data]);

  const refrigerantName = useMemo(() => {
    const refrigerantId = profileQuery.data?.systemProfile?.refrigerantId;

    if (!refrigerantId) {
      return null;
    }

    return refrigerantsQuery.data?.find(
      (item) => item.refrigerantId === refrigerantId,
    )?.name;
  }, [profileQuery.data?.systemProfile?.refrigerantId, refrigerantsQuery.data]);

  const rows = useMemo(
    () =>
      mapSystemProfileRows({
        equipmentProfile: profileQuery.data ?? null,
        areaServedDescriptions,
        refrigerantName,
      }),
    [profileQuery.data, areaServedDescriptions, refrigerantName],
  );

  const hasProfile = Boolean(profileQuery.data);

  const isProfileLoading =
    canFetch &&
    !hasProfile &&
    !profileQuery.isError &&
    (profileQuery.isLoading || profileQuery.isFetching);

  const refrigerantId = profileQuery.data?.systemProfile?.refrigerantId;

  const isRefrigerantsLoading =
    Boolean(refrigerantId) &&
    (refrigerantsQuery.isLoading || !refrigerantsQuery.isFetched);

  const isLoading =
    isProfileLoading || tagsQuery.isLoading || isRefrigerantsLoading;

  const isError = profileQuery.isError || tagsQuery.isError;

  return {
    rows,
    hasProfile,
    isLoading,
    isError,
  };
}
