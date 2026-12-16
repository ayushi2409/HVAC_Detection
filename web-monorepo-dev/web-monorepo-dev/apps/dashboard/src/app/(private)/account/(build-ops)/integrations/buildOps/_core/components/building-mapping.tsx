"use client";

import { Button } from "@nclarity/ui";
import clsx from "classnames";
import React, { useEffect, useMemo, useState } from "react";

import { BuildingMappingSkeleton } from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/components/building-mapping-skeleton";
import { EquipmentMappingTable } from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/components/equipment-mapping-table";
import { BuildingPropertyRow } from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/components/property-row";
import { useBuildOpsTabActions } from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/store/use-buildops-tab-actions";
import { toMappingEquipment } from "../helpers/equipmentLabel";
import { useBuildingMapping } from "../hooks/useBuildingMapping";

type InitialMapping = {
  siteId: string;
  siteName: string;
  siteMappingId: string;
};

type BuildOpsBuildingMappingProps = {
  buildingId?: string;
  initialMapping?: InitialMapping;
  initialEditMode?: boolean;
  onComplete: () => void;
};

export function BuildingMapping({
  buildingId,
  initialMapping,
  initialEditMode,
  onComplete,
}: BuildOpsBuildingMappingProps) {
  const {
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
    assetSelections,
    pendingAssetSelections,
    takenSiteByBuilding,
    handleSave,
    handleUnmapBuilding,
    handleSiteChange,
    handleAssetChange,
    handleConfirmAsset,
    handleDiscardAsset,
    handleDiscard,
    goToBuilding,
  } = useBuildingMapping({
    buildingId,
    initialMapping,
    initialEditMode,
    onComplete,
  });

  const [hasSiteValue, setHasSiteValue] = useState(false);
  const saveLabel = isLastBuilding ? "Save & Complete" : "Save & Next";

  // Standalone mode (/buildings/[id]) pushes its edit/save buttons up to the
  // BuildOps layout's tab row. Wizard mode keeps its inline footer.
  const isStandalone = buildingId !== undefined;
  const tabActions = useMemo(() => {
    if (!isStandalone) {
      return null;
    }

    if (isEditingProperty) {
      return (
        <React.Fragment>
          <Button
            type="button"
            variant="outlined"
            className="hover:bg-brand-100 hover:text-brand-500 border-none bg-transparent text-gray-800"
            disabled={isSaving}
            onClick={handleDiscard}
          >
            Discard Changes
          </Button>
          <Button
            type="button"
            variant="filled"
            disabled={isSaving || isUnmapping || !currentSiteSelection}
            onClick={handleSave}
          >
            {isSaving || isUnmapping ? "Saving..." : "Save Changes"}
          </Button>
        </React.Fragment>
      );
    }

    return (
      <Button
        type="button"
        variant="filled"
        onClick={() => setIsEditingProperty(true)}
      >
        Edit Mapping
      </Button>
    );
  }, [
    isStandalone,
    isEditingProperty,
    isSaving,
    isUnmapping,
    currentSiteSelection,
    handleDiscard,
    handleSave,
    setIsEditingProperty,
  ]);

  // Sync action buttons + title into the layout slot post-commit. Doing the
  // store write inside useEffect (instead of during render) keeps us inside
  // React's hooks model, avoids stale header actions when navigating away
  // (cleanup clears the node), and prevents the title from flashing before
  // the user actually arrives on this page.
  useEffect(() => {
    if (!isStandalone) return;
    useBuildOpsTabActions.setState({
      node: tabActions,
      titleSuffix: currentBuilding?.name ?? null,
    });

    return () => {
      useBuildOpsTabActions.setState({ node: null, titleSuffix: null });
    };
  }, [isStandalone, tabActions, currentBuilding?.name]);

  if (isLoading) {
    return <BuildingMappingSkeleton buildingId={buildingId} />;
  }

  if (!currentBuilding) {
    return null;
  }

  return (
    <div
      className={clsx(
        "mx-auto flex h-[calc(100vh-100px)] flex-col justify-between gap-4 rounded-lg bg-white px-6 py-6 shadow-sm",
        buildingId === undefined && "mt-4 w-full max-w-3xl",
      )}
    >
      <div>
        <BuildingPropertyRow
          buildingId={currentBuilding.id}
          buildingName={currentBuilding.name}
          selectedSiteId={currentSiteSelection?.siteId ?? null}
          selectedSiteName={currentSiteSelection?.siteName ?? null}
          disabled={buildingId ? !isEditingProperty : false}
          takenSiteByBuilding={takenSiteByBuilding}
          onSiteChange={handleSiteChange}
          onUnmap={handleUnmapBuilding}
          onHasValue={buildingId === undefined ? setHasSiteValue : undefined}
        />

        <EquipmentMappingTable
          disabled={buildingId ? !isEditingProperty : false}
          isSaving={isSaving}
          assetSelections={assetSelections}
          pendingAssetSelections={pendingAssetSelections}
          equipment={currentBuilding.equipment.map(toMappingEquipment)}
          selectedSiteId={
            currentSiteSelection?.siteId &&
            currentSiteSelection.siteId !== "map-none"
              ? currentSiteSelection.siteId
              : null
          }
          onConfirmAsset={handleConfirmAsset}
          onDiscardAsset={handleDiscardAsset}
          onAssetChange={handleAssetChange}
        />
      </div>

      {buildingId === undefined ? (
        <div
          style={{ borderTop: "1px solid #d6d6d6" }}
          className="flex items-center justify-between pt-4"
        >
          <span className="cursor-pointer text-sm text-blue-400">
            Need Help?
          </span>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">
              Building {buildingIndex + 1} of {buildings.length}
            </span>
            {buildingIndex > 0 ? (
              <Button
                size="small"
                variant="outlined"
                onClick={() => goToBuilding(buildings[buildingIndex - 1].id)}
              >
                Previous Building
              </Button>
            ) : null}
            <Button
              size="small"
              disabled={isSaving || isUnmapping || !hasSiteValue}
              onClick={handleSave}
            >
              {isSaving || isUnmapping ? "Saving..." : saveLabel}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
