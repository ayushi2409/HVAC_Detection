"use client";

import { VirtualizedCombobox } from "@nclarity/ui";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";

import { useDebouncedValue } from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/hooks/useDebouncedValue";
import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";
import { useBuildOpsMappingSelect } from "../hooks/useBuildOpsMappingSelect";

export type BuildOpsSiteSelection = {
  buildOpsSiteId: string | null;
  buildOpsSiteName: string | null;
};

type Props = {
  onSiteChange?: (siteId: string | null, siteName: string | null) => void;
};

export function BuildOpsMapping({ onSiteChange }: Props) {
  const { buildingId } = useParams<{ buildingId?: string }>();
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const [hideLinkedProperties, setHideLinkedProperties] = useState(true);
  const {
    isConnected,
    availableSites,
    isSearching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    totalCount,
    existingSiteId,
    existingSiteName,
  } = useBuildOpsMappingSelect(
    buildingId,
    debouncedSearch,
    hideLinkedProperties,
  );
  const isBuildOpsEnabled = useFeatureFlag("buildOps-integration");
  const [localValue, setLocalValue] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const displayValue = localValue
    ? localValue.id || "map-none"
    : existingSiteId || "map-none";

  const pinnedOptions = useMemo(() => {
    const pinned: {
      value: string;
      label: string;
      sublabel?: string;
      isDestructive?: boolean;
    }[] = [{ value: "map-none", label: "Map None", isDestructive: true }];

    if (displayValue !== "map-none") {
      const loaded = availableSites.find((s) => s.id === displayValue);
      const name =
        loaded?.name ||
        (localValue?.id === displayValue ? localValue.name : null) ||
        (existingSiteId === displayValue ? existingSiteName : null) ||
        "Unnamed Property";

      pinned.push({
        value: displayValue,
        label: name,
        sublabel: loaded?.address?.trim() || undefined,
      });
    }

    return pinned;
  }, [
    displayValue,
    availableSites,
    localValue,
    existingSiteId,
    existingSiteName,
  ]);

  const options = useMemo(
    () =>
      availableSites
        .filter((s) => s.name != null && s.id !== displayValue)
        .map((s) => ({
          value: s.id,
          label: s.name,
          sublabel: s.address?.trim() || undefined,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [availableSites, displayValue],
  );

  if (!isConnected || !isBuildOpsEnabled) return null;

  const handleChange = (value: string) => {
    if (value === "map-none") {
      setLocalValue({ id: "", name: "" });
      onSiteChange?.(null, null);

      return;
    }

    const site = availableSites.find((s) => s.id === value);

    setLocalValue({ id: value, name: site?.name ?? "" });
    onSiteChange?.(value, site?.name ?? "");
  };

  return (
    <div className="mt-6">
      <p className="mb-3 text-xs text-gray-500">BuildOps Mapping</p>
      <VirtualizedCombobox
        isFieldStyle
        label="Map to"
        placeholder="Search a BuildOps Property..."
        emptyLabel="No available options"
        value={displayValue}
        options={options}
        pinnedOptions={pinnedOptions}
        searchValue={searchInput}
        isSearching={isSearching}
        isFetchingNextPage={isFetchingNextPage}
        totalCount={totalCount}
        hideLinked={hideLinkedProperties}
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
