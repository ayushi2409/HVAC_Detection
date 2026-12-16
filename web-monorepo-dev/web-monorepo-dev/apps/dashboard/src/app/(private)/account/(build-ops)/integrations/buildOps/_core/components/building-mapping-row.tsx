import { IconButton, TextButton, VirtualizedCombobox } from "@nclarity/ui";
import { CheckIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useInfiniteQuery } from "@tanstack/react-query";
import React, { useMemo, useState } from "react";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import type { BuildingMapping } from "../types/types";

type BuildOpsConfigBuildingProps = {
  mapping: BuildingMapping;
  isBulkEditing: boolean;
  isSaving?: boolean;
  pendingSelection: {
    siteId: string;
    siteName: string;
    confirmed?: boolean;
    isAutofill?: boolean;
  } | null;
  takenSiteByBuilding: Map<string, string>;
  onEdit: (mappingId: string) => void;
  onView: (mappingId: string) => void;
  onSave: (mappingId: string) => void;
  onConfirm: (mappingId: string) => void;
  onDiscard: (mappingId: string) => void;
  onSelectProperty: (
    mappingId: string,
    siteId: string,
    siteName: string,
  ) => void;
  onUnmap: (mappingId: string) => void;
};

const siteNameCollator = new Intl.Collator(undefined, { sensitivity: "base" });
const SEARCH_PAGE_SIZE = 50;

function BuildingMappingRowImpl({
  mapping,
  isBulkEditing,
  isSaving = false,
  pendingSelection,
  takenSiteByBuilding,
  onEdit,
  onView,
  onSave,
  onConfirm,
  onDiscard,
  onSelectProperty,
  onUnmap,
}: BuildOpsConfigBuildingProps) {
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  const isUnmapped = !mapping.buildOpsProperty;
  const showSelectField = isUnmapped || isBulkEditing;
  const selectedSiteId = pendingSelection?.siteId;
  const mappedSiteId = mapping.buildOpsProperty?.id;
  const suggestedSiteId = mapping.suggestedBuildOpsSite?.id;

  // Remote, paginated search (FR-018) — only fetched while this row's
  // picker is actually visible, never the full ~4,000-row catalog.
  // Scrolling near the end of the loaded rows fetches the next page (see
  // `onEndReached` below).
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
    enabled: showSelectField,
    keepPreviousData: true,
  });

  const searchItems = useMemo(
    () => searchPages?.pages.flatMap((page) => page.items) ?? [],
    [searchPages],
  );

  // Same for every page of the current search term — any page's totalCount
  // reflects the full matching set.
  const totalCount = searchPages?.pages[0]?.totalCount;

  const catalogSitesById = useMemo(
    () => new Map(searchItems.map((s) => [s.id, s])),
    [searchItems],
  );

  const displayValue = (() => {
    if (!isBulkEditing) {
      return selectedSiteId ?? mappedSiteId ?? "map-none";
    }

    if (selectedSiteId) return selectedSiteId;
    if (mappedSiteId) return mappedSiteId;

    return "map-none";
  })();

  const showActionButtons = (() => {
    if (!isBulkEditing) {
      return isUnmapped && pendingSelection !== null;
    }

    const effectiveMapped = mappedSiteId ?? "map-none";

    return (
      pendingSelection !== null &&
      !pendingSelection.confirmed &&
      pendingSelection.siteId !== effectiveMapped
    );
  })();

  const comboboxValue = (() => {
    if (pendingSelection?.siteId === "map-none") return "map-none";
    if (displayValue === "map-none") return "";

    return displayValue;
  })();

  const pinnedOptions = useMemo(() => {
    const pinned: {
      value: string;
      label: string;
      sublabel?: string;
      isDestructive?: boolean;
      isSuggested?: boolean;
    }[] = [{ value: "map-none", label: "Map None", isDestructive: true }];

    if (comboboxValue && comboboxValue !== "map-none") {
      const loaded = catalogSitesById.get(comboboxValue);
      const name =
        loaded?.name ||
        (comboboxValue === selectedSiteId
          ? pendingSelection?.siteName
          : null) ||
        (comboboxValue === mappedSiteId
          ? mapping.buildOpsProperty?.name
          : null) ||
        (comboboxValue === suggestedSiteId
          ? mapping.suggestedBuildOpsSite?.name
          : null) ||
        "Unnamed Property";
      const address = loaded?.address?.trim() || undefined;

      pinned.push({
        value: comboboxValue,
        label: name,
        sublabel: address,
        isSuggested:
          isBulkEditing &&
          isUnmapped &&
          !pendingSelection?.confirmed &&
          comboboxValue === suggestedSiteId,
      });
    }

    return pinned;
  }, [
    comboboxValue,
    catalogSitesById,
    selectedSiteId,
    pendingSelection,
    mappedSiteId,
    mapping.buildOpsProperty,
    suggestedSiteId,
    mapping.suggestedBuildOpsSite,
    isBulkEditing,
    isUnmapped,
  ]);

  const [hideLinkedProperties, setHideLinkedProperties] = useState(true);

  const options = useMemo(() => {
    const items = searchItems
      .filter((s) => s.name && s.name.trim().length > 0)
      .filter((s) => {
        if (!hideLinkedProperties) return true;

        const taker = takenSiteByBuilding.get(s.id);

        return taker === undefined || taker === mapping.id;
      })
      .filter((s) => s.id !== comboboxValue);

    items.sort((a, b) => siteNameCollator.compare(a.name, b.name));

    return items.map((s) => ({
      value: s.id,
      label: s.name,
      sublabel: s.address?.trim() || undefined,
      isSuggested: s.id === suggestedSiteId,
    }));
  }, [
    searchItems,
    hideLinkedProperties,
    takenSiteByBuilding,
    mapping.id,
    comboboxValue,
    suggestedSiteId,
  ]);

  const handleChange = React.useCallback(
    (siteId: string) => {
      if (siteId === "map-none") {
        onUnmap(mapping.id);

        return;
      }

      const site =
        catalogSitesById.get(siteId) ??
        (siteId === suggestedSiteId
          ? { id: siteId, name: mapping.suggestedBuildOpsSite?.name ?? "" }
          : null);

      if (site) {
        onSelectProperty(mapping.id, siteId, site.name);
      }
    },
    [
      catalogSitesById,
      mapping.id,
      mapping.suggestedBuildOpsSite,
      onSelectProperty,
      onUnmap,
      suggestedSiteId,
    ],
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem] items-center gap-2 border-x-0 border-b border-t-0 border-solid border-gray-200 px-6 py-4 last:border-0">
      {/* Column 1 — nClarity Building */}
      <div className="flex min-w-0 flex-col">
        <p className="m-0 text-base font-medium text-gray-900">
          {mapping.nClarityBuilding.name}{" "}
          <span className="text-xs font-light">
            ({mapping.nClarityBuilding.equipmentMapped}/
            {mapping.nClarityBuilding.equipmentTotal} Equipment Mapped)
          </span>
        </p>
        <p className="m-0 text-xs text-gray-500">
          {mapping.nClarityBuilding.address}
        </p>
      </div>

      {/* Column 2 — Mapped BuildOps Property */}
      {showSelectField ? (
        <VirtualizedCombobox
          isFieldStyle
          label="Select to Map"
          placeholder="Search property..."
          emptyLabel="No properties found"
          value={comboboxValue}
          options={options}
          pinnedOptions={pinnedOptions}
          searchValue={searchInput}
          isSearching={isSearching}
          isFetchingNextPage={isFetchingNextPage}
          totalCount={totalCount}
          hideLinked={hideLinkedProperties}
          className={
            pendingSelection?.isAutofill && !pendingSelection?.confirmed
              ? "ring-brand w-full ring-2"
              : "w-full"
          }
          onSearchChange={setSearchInput}
          onHideLinkedChange={setHideLinkedProperties}
          onChange={handleChange}
          onEndReached={() => {
            if (hasNextPage) void fetchNextPage();
          }}
        />
      ) : (
        <div className="flex min-h-10 min-w-0 items-center rounded-md bg-gray-100 px-4 py-2 text-sm text-gray-600">
          {mapping.buildOpsProperty?.name?.trim() ?? ""}
        </div>
      )}

      {/* Column 3 — Actions */}
      <div className="flex items-center justify-end gap-2">
        {showActionButtons ? (
          <React.Fragment>
            <IconButton
              type="button"
              variant="outlined"
              disabled={isSaving}
              className="text-red-500"
              onClick={() => onDiscard(mapping.id)}
            >
              <XMarkIcon className="h-6 w-6" />
            </IconButton>
            <IconButton
              type="button"
              variant="outlined"
              disabled={isSaving}
              className=" border-green-500 p-0 text-green-500 data-[hover]:border-green-500 data-[hover]:bg-green-600/5"
              onClick={() => {
                if (!isBulkEditing) {
                  onSave(mapping.id);

                  return;
                }
                onConfirm(mapping.id);
              }}
            >
              {isSaving ? (
                <span
                  aria-label="Saving"
                  className="h-5 w-5 animate-spin rounded-full border-2 border-solid border-green-500 border-t-transparent"
                />
              ) : (
                <CheckIcon className="h-6 w-6" />
              )}
            </IconButton>
          </React.Fragment>
        ) : null}
        {!isUnmapped && !isBulkEditing ? (
          <React.Fragment>
            <TextButton
              type="button"
              variant="outlined"
              size="small"
              onClick={() => onEdit(mapping.id)}
            >
              Edit
            </TextButton>
            <TextButton
              type="button"
              variant="outlined"
              size="small"
              onClick={() => onView(mapping.id)}
            >
              View
            </TextButton>
          </React.Fragment>
        ) : null}
      </div>
    </div>
  );
}

export const BuildingMappingRow = React.memo(BuildingMappingRowImpl);
