import { toast } from "@nclarity/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import BuildingsService from "@/app/(private)/buildings/_core/client";
import { buildingsQueryKeys } from "@/app/(private)/buildings/_core/queryKeys";
import type { ApiErrorResponse } from "@/core/types";
import type { AssetSelection, SiteSelection } from "../types/types";

type InitialMapping = {
  siteId: string;
  siteName: string;
  siteMappingId: string;
};

type UseBuildingMappingProps = {
  buildingId?: string;
  initialMapping?: InitialMapping;
  initialEditMode?: boolean;
  onComplete: () => void;
};

export function useBuildingMapping({
  buildingId,
  initialMapping,
  initialEditMode,
  onComplete,
}: UseBuildingMappingProps) {
  const queryClient = useQueryClient();

  const { data: buildings = [], isLoading: isBuildingsLoading } = useQuery({
    queryKey: buildingsQueryKeys.list,
    queryFn: () => BuildingsService.getAllBuildings(),
    staleTime: Infinity,
  });

  const { data: siteMappingsData = [], isLoading: isMappingsLoading } =
    useQuery({
      queryKey: integrationsKeys.buildopsSiteMappings(),
      queryFn: () => IntegrationsService.getBuildOpsSiteMappings(),
      staleTime: Infinity,
    });

  const [internalBuildingId, setInternalBuildingId] = useState<string | null>(
    null,
  );
  const [isEditingProperty, setIsEditingProperty] = useState(
    initialEditMode ?? false,
  );
  const [siteSelections, setSiteSelections] = useState<
    Record<string, SiteSelection>
  >(() =>
    buildingId && initialMapping
      ? {
          [buildingId]: {
            siteId: initialMapping.siteId,
            siteName: initialMapping.siteName,
          },
        }
      : {},
  );
  const originalSiteIds: Record<string, string> =
    buildingId && initialMapping ? { [buildingId]: initialMapping.siteId } : {};
  const [currentSiteMappingIds, setCurrentSiteMappingIds] = useState<
    Record<string, string | null>
  >(() =>
    buildingId && initialMapping
      ? { [buildingId]: initialMapping.siteMappingId }
      : {},
  );
  const [assetSelections, setAssetSelections] = useState<
    Record<string, AssetSelection>
  >({});
  const [dirtyAssetBuildings, setDirtyAssetBuildings] = useState<Set<string>>(
    new Set(),
  );

  const currentBuildingId =
    buildingId ?? internalBuildingId ?? buildings[0]?.id;
  const buildingIndex = buildings.findIndex((b) => b.id === currentBuildingId);
  const currentBuilding = buildings[buildingIndex];
  const isLastBuilding = buildingIndex === buildings.length - 1;

  const dbSiteMappingId =
    siteMappingsData.find((m) => m.building.id === currentBuildingId)?.mapping
      ?.id ?? null;

  const effectiveSiteMappingId =
    currentSiteMappingIds[currentBuildingId ?? ""] ??
    (buildingId && initialMapping ? initialMapping.siteMappingId : null) ??
    dbSiteMappingId;

  const { data: existingAssetMappings = [] } = useQuery({
    queryKey: integrationsKeys.buildopsAssetMappings(effectiveSiteMappingId),
    queryFn: () =>
      IntegrationsService.getAssetMappings(effectiveSiteMappingId!),
    enabled: !!effectiveSiteMappingId,
    staleTime: Infinity,
  });

  const effectiveAssetSelections: Record<string, AssetSelection> = {};

  for (const m of existingAssetMappings) {
    if (m.mapping) {
      effectiveAssetSelections[m.equipment?.id] = {
        assetId: m.mapping.buildOpsAssetId,
        assetName: m.mapping.buildOpsAssetName,
      };
    }
  }

  Object.assign(effectiveAssetSelections, assetSelections);

  // siteId -> buildingId for all buildings except the current one being edited
  const takenSiteByBuilding = new Map<string, string>();

  for (const m of siteMappingsData) {
    if (m.building.id !== currentBuildingId && m.mapping) {
      takenSiteByBuilding.set(m.mapping.buildOpsSiteId, m.building.id);
    }
  }

  const currentSiteSelection = siteSelections[currentBuildingId ?? ""];
  const isSiteChanged =
    currentSiteSelection?.siteId !== originalSiteIds[currentBuildingId ?? ""];
  const isAssetChanged = dirtyAssetBuildings.has(currentBuildingId ?? "");

  const { mutate: syncMappings, isLoading: isSaving } = useMutation({
    mutationFn: () => {
      const payload = {
        currentSiteMappingId:
          currentSiteMappingIds[currentBuildingId ?? ""] ?? null,
        isSiteMappingChanged:
          isSiteChanged && currentSiteSelection?.siteId !== "map-none",
        ...(isSiteChanged &&
          currentSiteSelection?.siteId !== "map-none" && {
            siteMapping: {
              buildingId: currentBuildingId!,
              buildOpsSiteId: currentSiteSelection!.siteId,
              buildOpsSiteName: currentSiteSelection!.siteName,
            },
          }),
        isAssetMappingChanged: isAssetChanged,
        ...(isAssetChanged && {
          assetMappings: (currentBuilding?.equipment ?? [])
            .filter((eq) => {
              const sel = effectiveAssetSelections[eq.id];

              return sel && sel.assetId !== "map-none";
            })
            .map((eq) => ({
              equipmentId: eq.id,
              buildOpsAssetId: effectiveAssetSelections[eq.id].assetId,
              buildOpsAssetName: effectiveAssetSelections[eq.id].assetName,
            })),
        }),
      };

      return IntegrationsService.syncMappings(payload);
    },
    onSuccess: async (data) => {
      if (data.siteMapping?.[0]?.id) {
        setCurrentSiteMappingIds((prev) => ({
          ...prev,
          [currentBuildingId!]: data.siteMapping![0].id,
        }));
      }

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: integrationsKeys.buildopsSiteMappings(),
        }),
        queryClient.invalidateQueries({
          queryKey: integrationsKeys.buildopsAssetMappings(
            effectiveSiteMappingId,
          ),
        }),
        ...(currentSiteSelection?.siteId
          ? [
              queryClient.invalidateQueries({
                queryKey: integrationsKeys.buildopsCatalogAssets(
                  currentSiteSelection.siteId,
                ),
              }),
            ]
          : []),
      ]);

      const savedSiteMappingId = data.siteMapping?.[0]?.id;

      if (isSiteChanged && savedSiteMappingId) {
        queryClient.invalidateQueries({
          queryKey: integrationsKeys.buildopsAssetMappings(savedSiteMappingId),
        });
      }

      setIsEditingProperty(false);

      toast.success("Mapping saved successfully.");

      if (buildingId !== undefined || isLastBuilding) {
        onComplete();
      } else {
        setInternalBuildingId(buildings[buildingIndex + 1].id);
      }
    },
    onError: async (error) => {
      let message = "Failed to save mapping. Please try again.";

      if (error instanceof Error && "response" in error && error.response) {
        try {
          const response = error.response as Response;
          const errorParsed: ApiErrorResponse = await response.json();

          message = Array.isArray(errorParsed.message)
            ? errorParsed.message.join(", ")
            : errorParsed.message.split("-")[1]?.trim() || message;
        } catch (jsonParseError) {
          console.error("Failed to parse error response", jsonParseError);
        }
      }

      toast.error(message);
    },
  });

  const { mutate: deleteMapping, isLoading: isUnmapping } = useMutation({
    mutationFn: () =>
      IntegrationsService.deleteSiteMapping(effectiveSiteMappingId!),
    onSuccess: async () => {
      setCurrentSiteMappingIds((prev) => {
        const next = { ...prev };

        delete next[currentBuildingId!];

        return next;
      });
      setAssetSelections({});
      setDirtyAssetBuildings(new Set());

      await queryClient.invalidateQueries({
        queryKey: integrationsKeys.buildopsSiteMappings(),
        exact: true,
      });
      queryClient.removeQueries({
        queryKey: integrationsKeys.buildopsAssetMappings(
          effectiveSiteMappingId,
        ),
      });

      setIsEditingProperty(false);

      if (buildingId !== undefined || isLastBuilding) {
        onComplete();
      } else {
        setInternalBuildingId(buildings[buildingIndex + 1].id);
      }
    },
    onError: () => {
      toast.error("Failed to unmap building. Please try again.");
    },
  });

  function handleUnmapBuilding() {
    setSiteSelections((prev) => ({
      ...prev,
      [currentBuildingId!]: { siteId: "map-none", siteName: "Map None" },
    }));
  }

  function handleSave() {
    if (currentSiteSelection?.siteId === "map-none") {
      if (effectiveSiteMappingId) {
        deleteMapping();
      } else {
        setIsEditingProperty(false);
        if (buildingId !== undefined || isLastBuilding) {
          onComplete();
        } else {
          setInternalBuildingId(buildings[buildingIndex + 1].id);
        }
      }
    } else {
      syncMappings();
    }
  }

  function handleSiteChange(siteId: string, siteName: string) {
    setSiteSelections((prev) => ({
      ...prev,
      [currentBuildingId!]: { siteId, siteName },
    }));
  }

  const { mutate: deleteAssetMapping } = useMutation({
    mutationFn: ({ assetMappingId }: { assetMappingId: string }) =>
      IntegrationsService.deleteAssetMapping(
        effectiveSiteMappingId!,
        assetMappingId,
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: integrationsKeys.buildopsAssetMappings(
          effectiveSiteMappingId,
        ),
      });
    },
    onError: () => {
      toast.error("Failed to unmap asset. Please try again.");
    },
  });

  function handleAssetChange(
    equipmentId: string,
    assetId: string,
    assetName: string,
  ) {
    if (assetId === "map-none" && effectiveSiteMappingId) {
      const existingMapping = existingAssetMappings.find(
        (m) => m.equipment.id === equipmentId,
      );

      if (existingMapping?.mapping) {
        deleteAssetMapping({ assetMappingId: existingMapping.mapping.id });
      }
    }

    setAssetSelections((prev) => ({
      ...prev,
      [equipmentId]: { assetId, assetName },
    }));

    if (assetId !== "map-none") {
      setDirtyAssetBuildings((prev) => {
        const next = new Set(prev);

        next.add(currentBuildingId!);

        return next;
      });
    }
  }

  function handleDiscard() {
    if (buildingId && initialMapping) {
      setSiteSelections({
        [buildingId]: {
          siteId: initialMapping.siteId,
          siteName: initialMapping.siteName,
        },
      });
    }

    const buildingEquipmentIds = new Set(
      (currentBuilding?.equipment ?? []).map((eq) => eq.id),
    );

    setAssetSelections((prev) => {
      const next = { ...prev };

      for (const id of Object.keys(next)) {
        if (buildingEquipmentIds.has(id)) delete next[id];
      }

      return next;
    });
    setDirtyAssetBuildings((prev) => {
      if (!currentBuildingId || !prev.has(currentBuildingId)) return prev;

      const next = new Set(prev);

      next.delete(currentBuildingId);

      return next;
    });

    setIsEditingProperty(false);
  }

  function handleConfirmAsset(equipmentId: string) {
    setAssetSelections((prev) => {
      const existing = prev[equipmentId];

      if (!existing) return prev;

      return { ...prev, [equipmentId]: { ...existing, confirmed: true } };
    });
  }

  function handleDiscardAsset(equipmentId: string) {
    setAssetSelections((prev) => {
      if (!(equipmentId in prev)) return prev;

      const next = { ...prev };

      delete next[equipmentId];

      return next;
    });
    setDirtyAssetBuildings((prev) => {
      if (!currentBuildingId || !prev.has(currentBuildingId)) return prev;

      const stillDirty = (currentBuilding?.equipment ?? []).some(
        (eq) => eq.id !== equipmentId && assetSelections[eq.id] !== undefined,
      );

      if (stillDirty) return prev;

      const next = new Set(prev);

      next.delete(currentBuildingId);

      return next;
    });
  }

  function goToBuilding(id: string) {
    setInternalBuildingId(id);
  }

  const isLoading = isBuildingsLoading || isMappingsLoading;

  return {
    buildings,
    isLoading,
    isSaving,
    isUnmapping,
    currentBuilding,
    buildingIndex,
    isLastBuilding,
    currentSiteSelection,
    isEditingProperty,
    setIsEditingProperty,
    assetSelections: effectiveAssetSelections,
    pendingAssetSelections: assetSelections,
    takenSiteByBuilding,
    handleSave,
    handleUnmapBuilding,
    handleSiteChange,
    handleAssetChange,
    handleConfirmAsset,
    handleDiscardAsset,
    handleDiscard,
    goToBuilding,
  };
}
