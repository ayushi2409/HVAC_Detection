"use client";

import {
  IconButton,
  ToggleGroup,
  ToggleGroupItem,
  VirtualizedCombobox,
} from "@nclarity/ui";
import { CheckIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import { NO_DEVICE_LABEL } from "../helpers/equipmentLabel";
import type { AssetSelection, Equipment } from "../types/types";

type FilterTab = "all" | "mapped" | "unmapped";

const assetNameCollator = new Intl.Collator(undefined, { sensitivity: "base" });

type EquipmentMappingTableProps = {
  equipment: Equipment[];
  selectedSiteId: string | null;
  assetSelections: Record<string, AssetSelection>;
  pendingAssetSelections: Record<string, AssetSelection>;
  disabled?: boolean;
  isSaving?: boolean;
  onAssetChange: (
    equipmentId: string,
    assetId: string,
    assetName: string,
  ) => void;
  onConfirmAsset: (equipmentId: string) => void;
  onDiscardAsset: (equipmentId: string) => void;
};

type AssetOption = { id: string; name: string; type: string };

function AssetPickerCell({
  options,
  suggestedAssetId,
  value,
  hideLinked,
  onHideLinkedChange,
  onSelect,
}: {
  options: AssetOption[];
  suggestedAssetId: string;
  value: string;
  hideLinked: boolean;
  onHideLinkedChange: (checked: boolean) => void;
  onSelect: (assetId: string, assetName: string) => void;
}) {
  const [search, setSearch] = useState("");

  // Client-side search over the complete per-building asset slice (FR-014)
  // — the picker never re-fetches, it just narrows what's already loaded.
  const normalizedSearch = search.trim().toLowerCase();
  const filteredOptions = (
    normalizedSearch
      ? options.filter((asset) =>
          asset.name.toLowerCase().includes(normalizedSearch),
        )
      : options
  ).map((asset) => ({
    value: asset.id,
    label: asset.name,
    sublabel: asset.type || undefined,
    isSuggested: asset.id === suggestedAssetId,
  }));

  return (
    <VirtualizedCombobox
      className="w-full"
      label="Select a BuildOps Asset"
      placeholder="Search assets..."
      options={filteredOptions}
      value={value}
      searchValue={search}
      hideLinked={hideLinked}
      pinnedOptions={[
        { value: "map-none", label: "None", isDestructive: true },
      ]}
      onSearchChange={setSearch}
      onHideLinkedChange={onHideLinkedChange}
      onChange={(assetId) => {
        const asset = options.find((a) => a.id === assetId);

        onSelect(assetId, asset?.name ?? "");
      }}
    />
  );
}

export function EquipmentMappingTable({
  equipment,
  selectedSiteId,
  assetSelections,
  pendingAssetSelections,
  disabled = false,
  isSaving = false,
  onAssetChange,
  onConfirmAsset,
  onDiscardAsset,
}: EquipmentMappingTableProps) {
  const { data: catalogAssets = [] } = useQuery({
    queryKey: integrationsKeys.buildopsCatalogAssets(selectedSiteId ?? ""),
    queryFn: () =>
      IntegrationsService.getBuildOpsCatalogAssets(selectedSiteId!),
    enabled: !!selectedSiteId && selectedSiteId !== "map-none",
    staleTime: Infinity,
  });
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  // Default true: preserves today's behavior (never offer an asset already
  // claimed by another piece of equipment on screen). Turning it off lets
  // the user see the full list anyway — the backend still rejects a genuine
  // duplicate claim on save with a named-entity conflict error, so this is
  // safe to expose as a real choice rather than a silent hard rule.
  const [hideLinkedAssets, setHideLinkedAssets] = useState(true);

  const isMapped = (equipmentId: string) => {
    const sel = assetSelections[equipmentId];

    return sel !== undefined && sel.assetId !== "map-none";
  };

  const mappedCount = equipment.filter((e) => isMapped(e.id)).length;

  // Build a lookup of which asset ID is "claimed" by each equipment (selection or suggestion).
  // Computed over ALL equipment so tab filtering doesn't affect exclusion logic.
  const takenAssetByEquipment = new Map<string, string>(); // assetId -> equipmentId

  for (const e of equipment) {
    const effectiveId =
      assetSelections[e.id]?.assetId ??
      catalogAssets.find((a) => a.suggestedEquipmentId === e.id)?.id ??
      "";

    if (effectiveId && effectiveId !== "map-none") {
      takenAssetByEquipment.set(effectiveId, e.id);
    }
  }

  const sortedCatalogAssets = [...catalogAssets].sort((a, b) =>
    assetNameCollator.compare(a.name, b.name),
  );

  function enrichEquipmentItem(item: Equipment) {
    const savedAssetId = assetSelections[item.id]?.assetId ?? "";
    const suggestedAssetId = !disabled
      ? catalogAssets.find((a) => a.suggestedEquipmentId === item.id)?.id ?? ""
      : "";
    const effectiveAssetId = savedAssetId || suggestedAssetId;
    const effectiveAssetName =
      assetSelections[item.id]?.assetName ||
      catalogAssets.find((a) => a.id === effectiveAssetId)?.name ||
      "";
    const dropdownOptions = sortedCatalogAssets.filter((a) => {
      if (a.name === "") return false;

      const takenBy = takenAssetByEquipment.get(a.id);
      const takenByOther = takenBy !== undefined && takenBy !== item.id;

      return !hideLinkedAssets || !takenByOther;
    });

    const pendingSelection = pendingAssetSelections[item.id] ?? null;
    const showActionButtons =
      pendingSelection !== null && !pendingSelection.confirmed;

    return {
      ...item,
      effectiveAssetId,
      effectiveAssetName,
      suggestedAssetId,
      dropdownOptions,
      showActionButtons,
    };
  }

  const filteredEquipment = equipment
    .filter((e) => {
      if (activeTab === "mapped") return isMapped(e.id);
      if (activeTab === "unmapped") return !isMapped(e.id);

      return true;
    })
    .map(enrichEquipmentItem);

  return (
    <div className="rounded-lg bg-white">
      <div className="flex items-center justify-between px-4 py-4">
        <span className="text-sm font-medium text-gray-800">
          Equipment Mapping ({mappedCount}/{equipment.length} Mapped)
        </span>
        <div className="flex items-center gap-4">
          <ToggleGroup
            type="single"
            appearance="segmented"
            className="border-gray-300"
            value={activeTab}
            onValueChange={(v) => v && setActiveTab(v as FilterTab)}
          >
            <ToggleGroupItem size="sm" value="all">
              All
            </ToggleGroupItem>
            <ToggleGroupItem size="sm" value="mapped">
              Mapped
            </ToggleGroupItem>
            <ToggleGroupItem size="sm" value="unmapped">
              Unmapped
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem] rounded-t-xl bg-gray-200 px-4 py-2">
        <span className="text-sm font-medium text-gray-500">
          nClarity Equipment ({equipment.length})
        </span>
        <span className="text-sm font-medium text-gray-500">
          Map to BuildOps Asset
        </span>
        <span />
      </div>

      <div className="h-[calc(100vh-450px)] overflow-y-auto">
        {filteredEquipment.length === 0 ? (
          <div className="py-8 text-center text-sm text-gray-400">
            No equipment found
          </div>
        ) : (
          filteredEquipment.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem] items-center gap-2 border-b border-t-0 border-solid border-gray-100 px-4 py-3"
            >
              <div>
                <p className="m-0 text-sm font-medium text-gray-800">
                  {item.name}
                </p>
                <p className="m-0 text-xs text-gray-400">
                  {item.pulseId ? `ID: ${item.pulseId}` : NO_DEVICE_LABEL}
                </p>
              </div>

              {disabled ? (
                <div className="rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-800">
                  {item.effectiveAssetName || "-"}
                </div>
              ) : (
                <AssetPickerCell
                  options={item.dropdownOptions}
                  suggestedAssetId={item.suggestedAssetId}
                  value={item.effectiveAssetId}
                  hideLinked={hideLinkedAssets}
                  onHideLinkedChange={setHideLinkedAssets}
                  onSelect={(assetId, assetName) =>
                    onAssetChange(item.id, assetId, assetName)
                  }
                />
              )}

              <div className="flex items-center justify-end gap-2">
                {item.showActionButtons ? (
                  <React.Fragment>
                    <IconButton
                      type="button"
                      variant="outlined"
                      disabled={isSaving}
                      className="text-red-500"
                      onClick={() => onDiscardAsset(item.id)}
                    >
                      <XMarkIcon className="h-6 w-6" />
                    </IconButton>
                    <IconButton
                      type="button"
                      variant="outlined"
                      disabled={isSaving}
                      className="border-green-500 p-0 text-green-500 data-[hover]:border-green-500 data-[hover]:bg-green-600/5"
                      onClick={() => onConfirmAsset(item.id)}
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
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
