/* eslint-disable import/no-unresolved */
"use client";

import { Button, ConfirmModal } from "@nclarity/ui";
import { BuildingOffice2Icon } from "@heroicons/react/24/outline";
import React, { useCallback, useEffect, useMemo, useState } from "react";

import { BuildingMappingRow } from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/components/building-mapping-row";
import { useBuildingsTab } from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/hooks/useBuildingsTab";
import { useBuildOpsTabActions } from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/store/use-buildops-tab-actions";

export default function BuildingsTab() {
  const {
    mappings,
    isLoading,
    isSaving,
    savingMappingId,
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
  } = useBuildingsTab();

  const [showDiscardModal, setShowDiscardModal] = useState(false);

  const unconfirmedSuggestionCount = useMemo(
    () =>
      Object.values(pendingSelections).filter(
        (s) => s.isAutofill && !s.confirmed,
      ).length,
    [pendingSelections],
  );

  const handleApplyChanges = useCallback(() => {
    if (unconfirmedSuggestionCount > 0) {
      setShowDiscardModal(true);

      return;
    }

    handleSave();
  }, [unconfirmedSuggestionCount, handleSave]);

  const tabActions = useMemo(
    () =>
      isBulkEditing ? (
        <React.Fragment>
          <Button
            variant="outlined"
            className="hover:bg-brand-100 hover:text-brand-500 border-none bg-transparent text-gray-800"
            onClick={handleBulkDiscard}
          >
            Discard Changes
          </Button>
          <Button variant="outlined" onClick={handleAutofill}>
            Auto Match
          </Button>
          <Button disabled={isSaving} onClick={handleApplyChanges}>
            {isSaving ? "Saving..." : "Apply Changes"}
          </Button>
        </React.Fragment>
      ) : (
        <Button onClick={() => setIsBulkEditing(true)}>Bulk Edit</Button>
      ),
    [
      isBulkEditing,
      isSaving,
      handleBulkDiscard,
      handleAutofill,
      handleApplyChanges,
      setIsBulkEditing,
    ],
  );

  useEffect(() => {
    useBuildOpsTabActions.setState({ node: tabActions, titleSuffix: null });

    return () => {
      useBuildOpsTabActions.setState({ node: null, titleSuffix: null });
    };
  }, [tabActions]);

  if (isLoading) {
    return (
      <div className="w-full">
        <div className="grid grid-cols-[1fr_1fr] items-center rounded-t-xl border-b border-gray-200 bg-gray-100 px-6 py-3">
          <span className="text-sm font-medium text-gray-500">
            nClarity Buildings
          </span>
          <span className="text-sm font-medium text-gray-500">
            Mapped to BuildOps Property
          </span>
        </div>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="grid grid-cols-[1fr_1fr] items-center gap-2 border-x-0 border-b border-t-0 border-solid border-gray-200 px-6 py-4 last:border-0"
          >
            <div className="flex flex-col gap-2">
              <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
            </div>
            <div className="flex flex-row items-center gap-3">
              <div className="h-11 w-[26.25rem] animate-pulse rounded-lg bg-gray-100" />
              <div className="w-28 shrink-0" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (mappings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
          <BuildingOffice2Icon className="h-7 w-7 text-gray-400" />
        </div>
        <h6 className="m-0 text-base font-medium text-gray-900">
          No building mappings yet
        </h6>
        <p className="text-gra-500 m-0 max-w-xs text-sm">
          Map at least one building to unlock the BuildOps integration features.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <ConfirmModal
        title="Discard unconfirmed suggestions?"
        confirmLabel="Confirm"
        open={showDiscardModal}
        onOpenChange={setShowDiscardModal}
        onConfirm={() => {
          setShowDiscardModal(false);
          handleSave();
        }}
      >
        <p className="m-0 text-sm text-gray-600">
          {unconfirmedSuggestionCount} unconfirmed{" "}
          {unconfirmedSuggestionCount === 1 ? "suggestion" : "suggestions"} will
          be discarded. Only confirmed selections will be saved.
        </p>
      </ConfirmModal>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem] items-center rounded-t-xl border-b border-gray-200 bg-gray-100 px-6 py-3">
        <span className="text-sm font-medium text-gray-500">
          nClarity Buildings
        </span>
        <span className="text-sm font-medium text-gray-500">
          Mapped to BuildOps Property
        </span>
        <div />
      </div>
      {mappings.map((mapping) => (
        <BuildingMappingRow
          key={mapping.id}
          mapping={mapping}
          isBulkEditing={isBulkEditing}
          isSaving={savingMappingId === mapping.id}
          takenSiteByBuilding={takenSiteByBuilding}
          pendingSelection={pendingSelections[mapping.id] ?? null}
          onEdit={handleEdit}
          onView={handleView}
          onSave={handleSave}
          onConfirm={handleConfirmSelection}
          onDiscard={handleDiscard}
          onUnmap={handleUnmap}
          onSelectProperty={handleSelectProperty}
        />
      ))}
    </div>
  );
}
