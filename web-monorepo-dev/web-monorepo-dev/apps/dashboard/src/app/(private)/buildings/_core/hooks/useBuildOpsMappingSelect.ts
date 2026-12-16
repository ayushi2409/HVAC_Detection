"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";

const SEARCH_PAGE_SIZE = 50;

export function useBuildOpsMappingSelect(
  buildingId?: string,
  search = "",
  hideLinked = true,
) {
  const { data: connection } = useQuery({
    queryKey: integrationsKeys.buildopsConnection(),
    queryFn: () => IntegrationsService.getBuildOpsConnection(),
  });

  const isConnected = connection?.status === "CONNECTED";

  const {
    data: searchPages,
    isFetching: isSearching,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: [...integrationsKeys.buildopsCatalogSites(), "search", search],
    queryFn: ({ pageParam = 0 }) =>
      IntegrationsService.searchBuildOpsCatalogSites({
        search: search || undefined,
        limit: SEARCH_PAGE_SIZE,
        offset: pageParam,
      }),
    getNextPageParam: (lastPage) => {
      const nextOffset = lastPage.offset + lastPage.items.length;

      return nextOffset < lastPage.totalCount ? nextOffset : undefined;
    },
    enabled: isConnected,
    keepPreviousData: true,
  });

  const searchItems = useMemo(
    () => searchPages?.pages.flatMap((page) => page.items) ?? [],
    [searchPages],
  );

  const totalCount = searchPages?.pages[0]?.totalCount;

  const { data: siteMappingsData = [] } = useQuery({
    queryKey: integrationsKeys.buildopsSiteMappings(),
    queryFn: () => IntegrationsService.getBuildOpsSiteMappings(),
    enabled: isConnected,
    staleTime: Infinity,
  });

  const takenSiteByBuilding = new Map<string, string>();

  for (const item of siteMappingsData) {
    if (item.mapping?.buildOpsSiteId) {
      takenSiteByBuilding.set(item.mapping.buildOpsSiteId, item.building.id);
    }
  }

  const availableSites = searchItems.filter(
    (site) =>
      !hideLinked ||
      !takenSiteByBuilding.has(site.id) ||
      takenSiteByBuilding.get(site.id) === buildingId,
  );

  const existingMappingRecord = buildingId
    ? siteMappingsData.find((item) => item.building.id === buildingId)
    : undefined;

  return {
    isConnected,
    availableSites,
    isSearching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    totalCount,
    existingSiteId: existingMappingRecord?.mapping?.buildOpsSiteId ?? "",
    existingSiteName: existingMappingRecord?.mapping?.buildOpsSiteName ?? "",
    existingMappingRecordId: existingMappingRecord?.mapping?.id,
  };
}
