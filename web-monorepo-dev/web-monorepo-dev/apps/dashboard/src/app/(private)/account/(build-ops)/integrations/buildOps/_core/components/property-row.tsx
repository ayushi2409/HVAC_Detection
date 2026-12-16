"use client";

import { TextField, VirtualizedCombobox } from "@nclarity/ui";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import React, { useEffect, useMemo, useState } from "react";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

type BuildingPropertyRowProps = {
  buildingId: string;
  buildingName: string;
  selectedSiteId: string | null;
  /** Name of the currently selected/mapped site, if known by the caller —
   * avoids depending on the selected site being present in whichever
   * search page happens to be loaded (FR-018: search is remote/paginated,
   * so the full catalog is never held client-side). */
  selectedSiteName?: string | null;
  disabled?: boolean;
  takenSiteByBuilding?: Map<string, string>;
  onSiteChange: (siteId: string, siteName: string) => void;
  onUnmap: () => void;
  onHasValue?: (hasValue: boolean) => void;
};

const siteNameCollator = new Intl.Collator(undefined, {
  sensitivity: "base",
});

const SEARCH_PAGE_SIZE = 50;

function BuildingPropertyRowImpl({
  buildingId,
  buildingName,
  selectedSiteId,
  selectedSiteName,
  disabled = false,
  takenSiteByBuilding,
  onSiteChange,
  onUnmap,
  onHasValue,
}: BuildingPropertyRowProps) {
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const { data: siteMappingsData = [] } = useQuery({
    queryKey: integrationsKeys.buildopsSiteMappings(),
    queryFn: () => IntegrationsService.getBuildOpsSiteMappings(),
    staleTime: Infinity,
  });

  const suggestion = useMemo(
    () =>
      siteMappingsData.find((m) => m.building.id === buildingId)?.suggestion ??
      null,
    [siteMappingsData, buildingId],
  );

  const {
    data: searchPages,
    isFetching: isSearching,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: [
      ...integrationsKeys.buildopsCatalogSites(),
      "search",
      debouncedSearch,
    ],
    queryFn: ({ pageParam = 0 }) =>
      IntegrationsService.searchBuildOpsCatalogSites({
        search: debouncedSearch || undefined,
        limit: SEARCH_PAGE_SIZE,
        offset: pageParam,
      }),
    getNextPageParam: (lastPage) => {
      const nextOffset = lastPage.offset + lastPage.items.length;

      return nextOffset < lastPage.totalCount ? nextOffset : undefined;
    },
    keepPreviousData: true,
  });

  const searchItems = useMemo(
    () => searchPages?.pages.flatMap((page) => page.items) ?? [],
    [searchPages],
  );

  const totalCount = searchPages?.pages[0]?.totalCount;

  const catalogSitesById = useMemo(
    () => new Map(searchItems.map((s) => [s.id, s])),
    [searchItems],
  );

  const selectedBuildOpsSiteId = selectedSiteId ?? suggestion?.id ?? "map-none";

  const isShowingSuggestion =
    suggestion !== null && selectedBuildOpsSiteId === suggestion.id;

  const pinnedOptions = useMemo(() => {
    const pinned: {
      value: string;
      label: string;
      sublabel?: string;
      isDestructive?: boolean;
      isSuggested?: boolean;
    }[] = [{ value: "map-none", label: "Map None", isDestructive: true }];

    if (selectedBuildOpsSiteId && selectedBuildOpsSiteId !== "map-none") {
      const loaded = catalogSitesById.get(selectedBuildOpsSiteId);
      const name =
        loaded?.name ||
        (selectedSiteId === selectedBuildOpsSiteId ? selectedSiteName : null) ||
        (suggestion?.id === selectedBuildOpsSiteId
          ? suggestion.companyName
          : null) ||
        "Unnamed Property";
      const address = loaded?.address?.trim() || undefined;

      pinned.push({
        value: selectedBuildOpsSiteId,
        label: name,
        sublabel: address,
        isSuggested: isShowingSuggestion,
      });
    }

    return pinned;
  }, [
    selectedBuildOpsSiteId,
    catalogSitesById,
    selectedSiteId,
    selectedSiteName,
    suggestion,
    isShowingSuggestion,
  ]);

  const [hideLinkedProperties, setHideLinkedProperties] = useState(true);

  const options = useMemo(() => {
    const items = searchItems
      .filter((s) => s.name && s.name.trim().length > 0)
      .filter(
        (s) =>
          !hideLinkedProperties ||
          !takenSiteByBuilding?.has(s.id) ||
          takenSiteByBuilding.get(s.id) === buildingId,
      )
      .filter((s) => s.id !== selectedBuildOpsSiteId);

    items.sort((a, b) => siteNameCollator.compare(a.name, b.name));

    return items.map((s) => ({
      value: s.id,
      label: s.name,
      sublabel: s.address?.trim() || undefined,
      isSuggested: s.id === suggestion?.id,
    }));
  }, [
    searchItems,
    hideLinkedProperties,
    takenSiteByBuilding,
    buildingId,
    selectedBuildOpsSiteId,
    suggestion,
  ]);

  useEffect(() => {
    onHasValue?.(!!selectedBuildOpsSiteId);
  }, [selectedBuildOpsSiteId, onHasValue]);

  useEffect(() => {
    if (onHasValue && !selectedSiteId && suggestion) {
      onSiteChange(suggestion.id, suggestion.companyName ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBuildOpsSiteId]);

  const handleChange = React.useCallback(
    (value: string) => {
      if (value === "map-none") {
        onUnmap();

        return;
      }

      const site =
        catalogSitesById.get(value) ??
        (suggestion?.id === value
          ? { id: value, name: suggestion.companyName ?? "" }
          : null);

      if (site) onSiteChange(site.id, site.name ?? "");
    },
    [catalogSitesById, onSiteChange, onUnmap, suggestion],
  );

  return (
    <div className="grid grid-cols-2 items-end gap-4">
      <TextField
        disabled
        className="!m-0 text-lg"
        label="nClarity Building"
        value={buildingName}
        LabelProps={{
          className: "static mb-1.5 bg-transparent px-0 text-base font-normal",
        }}
      />
      <VirtualizedCombobox
        isFieldStyle
        fieldLabel="Map to BuildOps Property"
        label="Select a BuildOps Property"
        placeholder="Search a BuildOps Property..."
        emptyLabel="No available options"
        value={selectedBuildOpsSiteId}
        options={options}
        pinnedOptions={pinnedOptions}
        searchValue={searchInput}
        isSearching={isSearching}
        isFetchingNextPage={isFetchingNextPage}
        totalCount={totalCount}
        hideLinked={hideLinkedProperties}
        disabled={disabled}
        className="min-w-0"
        onSearchChange={setSearchInput}
        onHideLinkedChange={setHideLinkedProperties}
        onChange={handleChange}
        onEndReached={() => {
          if (hasNextPage) void fetchNextPage();
        }}
      />
    </div>
  );
}

export const BuildingPropertyRow = React.memo(BuildingPropertyRowImpl);
