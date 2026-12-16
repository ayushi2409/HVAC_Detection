/* eslint-disable import/no-unresolved */
import { toast } from "@nclarity/ui";
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import type { ApiErrorResponse } from "@/core/types";
import type { BuildingMapping } from "../types/types";

export function useBuildingsTab() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingMappingId, setSavingMappingId] = useState<string | null>(null);
  const [isBulkEditing, setIsBulkEditing] = useState(false);
  const [isBulkApplying, setIsBulkApplying] = useState(false);
  const [pendingSelections, setPendingSelections] = useState<
    Record<
      string,
      {
        siteId: string;
        siteName: string;
        confirmed?: boolean;
        isAutofill?: boolean;
      }
    >
  >({});

  const { data: siteMappingsData, isLoading: isMappingsLoading } = useQuery({
    queryKey: integrationsKeys.buildopsSiteMappings(),
    queryFn: () => IntegrationsService.getBuildOpsSiteMappings(),
    staleTime: Infinity,
  });

  const {
    mutate: upsertMappings,
    mutateAsync: upsertMappingsAsync,
    isLoading: isSaving,
  } = useMutation({
    mutationFn: (
      mappings: {
        buildingId: string;
        buildOpsSiteId: string;
        buildOpsSiteName: string;
      }[],
    ) => IntegrationsService.saveBuildOpsSiteMapping(mappings),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: integrationsKeys.buildopsSiteMappings(),
      });
      toast.success("Mapping saved successfully.");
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

  const mappedSiteIds = useMemo(
    () =>
      (siteMappingsData ?? [])
        .filter((item) => item.mapping !== null)
        .map((item) => item.mapping!.id),
    [siteMappingsData],
  );

  const assetMappingResults = useQueries({
    queries: mappedSiteIds.map((siteMappingId) => ({
      queryKey: integrationsKeys.buildopsAssetMappings(siteMappingId),
      queryFn: () => IntegrationsService.getAssetMappings(siteMappingId),
      staleTime: Infinity,
    })),
  });

  const equipmentCounts = useMemo(
    () =>
      mappedSiteIds.map(
        (_, i) =>
          assetMappingResults[i]?.data?.filter((m) => m.mapping !== null)
            .length ?? 0,
      ),
    [mappedSiteIds, assetMappingResults],
  );

  const equipmentMappedBySiteMappingId = useMemo(
    () => new Map(mappedSiteIds.map((id, i) => [id, equipmentCounts[i]])),
    [mappedSiteIds, equipmentCounts],
  );

  const mappings = useMemo<BuildingMapping[]>(() => {
    return (siteMappingsData ?? []).map((item) => {
      return {
        id: item.building.id,
        siteMappingId: item.mapping?.id ?? null,
        nClarityBuilding: {
          name: item.building.name,
          address: item.building.address,
          equipmentMapped: item.mapping
            ? equipmentMappedBySiteMappingId.get(item.mapping.id) ?? 0
            : 0,
          equipmentTotal: item.equipmentStats.total,
        },
        buildOpsProperty: item.mapping
          ? {
              id: item.mapping.buildOpsSiteId,
              name: item.mapping.buildOpsSiteName,
              address: "",
            }
          : null,
        // Address isn't available from this endpoint yet (T025) — the
        // per-row picker resolves it itself if the suggestion happens to be
        // in the currently loaded search page.
        suggestedBuildOpsSite: item.suggestion
          ? {
              id: item.suggestion.id,
              name: item.suggestion.companyName ?? "",
              address: "",
            }
          : null,
      };
    });
  }, [siteMappingsData, equipmentMappedBySiteMappingId]);

  // Mirror EquipmentMappingTable's takenAssetByEquipment: siteId -> buildingId
  // pending selections override persisted so live changes immediately reflect in other rows
  const takenSiteByBuilding = useMemo(() => {
    const result = new Map<string, string>();

    for (const m of mappings) {
      const effectiveSiteId =
        pendingSelections[m.id]?.siteId ?? m.buildOpsProperty?.id ?? "";

      if (effectiveSiteId && effectiveSiteId !== "map-none") {
        result.set(effectiveSiteId, m.id);
      }
    }

    return result;
  }, [mappings, pendingSelections]);

  const mappingsRef = useRef(mappings);

  mappingsRef.current = mappings;
  const pendingSelectionsRef = useRef(pendingSelections);

  pendingSelectionsRef.current = pendingSelections;
  const isBulkEditingRef = useRef(isBulkEditing);

  isBulkEditingRef.current = isBulkEditing;

  const handleEdit = useCallback(
    (id: string) => {
      router.push(`/account/integrations/buildOps/buildings/${id}?edit=true`);
    },
    [router],
  );

  const handleView = useCallback(
    (id: string) => {
      router.push(`/account/integrations/buildOps/buildings/${id}`);
    },
    [router],
  );

  const handleSelectProperty = useCallback(
    (mappingId: string, siteId: string, siteName: string) => {
      setPendingSelections((prev) => {
        const existing = prev[mappingId];
        const keepConfirmed =
          existing?.confirmed === true && existing.siteId === siteId;

        return {
          ...prev,
          [mappingId]: {
            siteId,
            siteName,
            confirmed: keepConfirmed ? true : undefined,
          },
        };
      });
    },
    [],
  );

  const {
    mutate: unmapBuilding,
    mutateAsync: unmapBuildingAsync,
    isLoading: isUnmapping,
  } = useMutation({
    mutationFn: (siteMappingId: string) =>
      IntegrationsService.deleteSiteMapping(siteMappingId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: integrationsKeys.buildopsSiteMappings(),
      });
    },
    onError: () => {
      toast.error("Failed to unmap building. Please try again.");
    },
  });

  const handleSave = useCallback(
    async (id?: string) => {
      if (id) {
        const selection = pendingSelectionsRef.current[id];

        if (!selection || selection.siteId === "map-none") {
          setPendingSelections((prev) => {
            const next = { ...prev };

            delete next[id];

            return next;
          });
          setEditingId(null);

          return;
        }

        setSavingMappingId(id);
        upsertMappings(
          [
            {
              buildingId: id,
              buildOpsSiteId: selection.siteId,
              buildOpsSiteName: selection.siteName,
            },
          ],
          {
            onSuccess: () => {
              setPendingSelections((prev) => {
                const next = { ...prev };

                delete next[id];

                return next;
              });
              setEditingId(null);
              setSavingMappingId(null);
            },
            onError: () => {
              setPendingSelections((prev) => {
                const next = { ...prev };

                delete next[id];

                return next;
              });
              setEditingId(null);
              setSavingMappingId(null);
            },
          },
        );
      } else {
        const pendingEntries = Object.entries(pendingSelectionsRef.current);
        const mapEntries = pendingEntries.filter(
          ([_, { siteId }]) => siteId !== "map-none",
        );
        const unmapEntries = pendingEntries.filter(
          ([_, { siteId }]) => siteId === "map-none",
        );

        const cleanup = () => {
          setPendingSelections({});
          setIsBulkEditing(false);
          setIsBulkApplying(false);
        };

        setIsBulkApplying(true);

        const unmapPromises = unmapEntries.flatMap(([mappingId]) => {
          const siteMappingId = mappingsRef.current.find(
            (m) => m.id === mappingId,
          )?.siteMappingId;

          if (!siteMappingId) return [];

          return [unmapBuildingAsync(siteMappingId).catch(() => {})];
        });

        if (!mapEntries.length) {
          await Promise.all(unmapPromises);
          await queryClient.invalidateQueries({
            queryKey: integrationsKeys.buildopsSiteMappings(),
          });
          cleanup();

          return;
        }

        const upsertPromise = upsertMappingsAsync(
          mapEntries.map(([buildingId, { siteId, siteName }]) => ({
            buildingId,
            buildOpsSiteId: siteId,
            buildOpsSiteName: siteName,
          })),
        ).catch(() => {});

        await Promise.all([...unmapPromises, upsertPromise]);
        await queryClient.invalidateQueries({
          queryKey: integrationsKeys.buildopsSiteMappings(),
        });
        cleanup();
      }
    },
    [upsertMappings, upsertMappingsAsync, unmapBuildingAsync, queryClient],
  );

  const handleDiscard = useCallback((mappingId: string) => {
    setPendingSelections((prev) => {
      const next = { ...prev };

      delete next[mappingId];

      return next;
    });
  }, []);

  const handleBulkDiscard = useCallback(() => {
    setEditingId(null);
    setIsBulkEditing(false);
    setPendingSelections({});
  }, []);

  const handleConfirmSelection = useCallback((mappingId: string) => {
    setPendingSelections((prev) => {
      const selection = prev[mappingId];

      if (!selection) return prev;

      const { isAutofill: _dropped, ...rest } = selection;

      return { ...prev, [mappingId]: { ...rest, confirmed: true } };
    });
  }, []);

  const handleUnmap = useCallback(
    (mappingId: string) => {
      if (!isBulkEditingRef.current) {
        const siteMappingId = mappingsRef.current.find(
          (m) => m.id === mappingId,
        )?.siteMappingId;

        if (siteMappingId) {
          unmapBuilding(siteMappingId);
        }
      }

      setPendingSelections((prev) => {
        const existing = prev[mappingId];
        const keepConfirmed =
          existing?.confirmed === true && existing.siteId === "map-none";

        return {
          ...prev,
          [mappingId]: {
            siteId: "map-none",
            siteName: "Map None",
            confirmed: keepConfirmed ? true : undefined,
          },
        };
      });
    },
    [unmapBuilding],
  );

  const handleAutofill = useCallback(() => {
    const toFill = mappingsRef.current.filter(
      (m) =>
        !m.buildOpsProperty &&
        m.suggestedBuildOpsSite &&
        !pendingSelectionsRef.current[m.id]?.confirmed,
    );

    if (toFill.length === 0) {
      toast("No properties were suggested.");

      return;
    }

    setPendingSelections((prev) => {
      const next = { ...prev };

      for (const m of toFill) {
        const { id, name, address } = m.suggestedBuildOpsSite!;

        next[m.id] = {
          siteId: id,
          siteName: name?.trim() || address?.trim() || "",
          isAutofill: true,
        };
      }

      return next;
    });

    toast.success(
      `${toFill.length} ${
        toFill.length === 1 ? "property" : "properties"
      } suggested.`,
    );
  }, []);

  const isLoading = isMappingsLoading;

  return {
    mappings,
    isLoading,
    isSaving: isSaving || isBulkApplying,
    savingMappingId,
    isUnmapping,
    editingId,
    isBulkEditing,
    setIsBulkEditing,
    pendingSelections,
    takenSiteByBuilding,
    handleEdit,
    handleView,
    handleSelectProperty,
    handleConfirmSelection,
    handleAutofill,
    handleSave,
    handleDiscard,
    handleBulkDiscard,
    handleUnmap,
  };
}
