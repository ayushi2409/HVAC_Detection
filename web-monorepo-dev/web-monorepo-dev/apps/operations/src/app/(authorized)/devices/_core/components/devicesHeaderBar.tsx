"use client";

import { Button } from "@nclarity/ui";
import { LinkIcon, TrashIcon, XMarkIcon } from "@heroicons/react/24/solid";
import React, { useState } from "react";

import { useBulkSelectStore } from "../store/bulkSelect";
import DeviceSearchBar from "./DeviceSearchBar";
import { AddDevice } from "./add";
import { BulkAllocateDevices } from "./bulkAllocate";
import { BulkDeleteConfirmModal } from "./bulkDeleteConfirm";

export function DevicesHeaderBar() {
  const selectedCount = useBulkSelectStore((s) => s.selectedCount);
  const selectedRows = useBulkSelectStore((s) => s.selectedRows);
  const gridApi = useBulkSelectStore((s) => s.gridApi);
  const isSelecting = selectedCount > 0;
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAllocateOpen, setIsAllocateOpen] = useState(false);

  const clearSelection = () => {
    gridApi?.deselectAll();
  };

  return (
    <div className="mb-4 flex shrink-0 items-center justify-between">
      {/* Both variants are always rendered, stacked in the same grid cell.
          A `visibility: hidden` element still reserves its layout space, so
          this column's height is always the taller (default) variant's
          actual rendered height — never a guessed/hardcoded number, so it
          can't clip the content or drift out of sync. */}
      <div className="grid w-[50%]">
        <div
          className={`col-start-1 row-start-1 ${
            isSelecting ? "invisible" : "visible"
          }`}
        >
          <h1 className="m-0 text-5xl font-bold text-black/80">Devices</h1>
          <p>
            Monitor connectivity, firmware health, and real-time status of all
            Pulse devices across locations.
          </p>
        </div>
        <div
          className={`col-start-1 row-start-1 flex items-center gap-3 ${
            isSelecting ? "visible" : "invisible"
          }`}
        >
          <button
            type="button"
            aria-label="Clear selection"
            className="border-none bg-transparent p-0"
            onClick={clearSelection}
          >
            <XMarkIcon className="h-6 w-6 text-black/60" />
          </button>
          <h1 className="m-0 text-2xl font-bold text-black/80">
            {selectedCount} {selectedCount === 1 ? "Device" : "Devices"}{" "}
            Selected
          </h1>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <DeviceSearchBar />
        {isSelecting ? (
          <React.Fragment>
            <Button
              className="border-red-600 bg-red-600 text-white data-[hover]:bg-red-800"
              onClick={() => setIsDeleteModalOpen(true)}
            >
              <TrashIcon className="h-5 w-5" />
              Delete
            </Button>
            <Button onClick={() => setIsAllocateOpen(true)}>
              <LinkIcon className="h-5 w-5" />
              Allocate to
            </Button>
            <BulkAllocateDevices
              open={isAllocateOpen}
              onOpenChange={setIsAllocateOpen}
            />
          </React.Fragment>
        ) : (
          <AddDevice />
        )}
      </div>
      <BulkDeleteConfirmModal
        open={isDeleteModalOpen}
        selectedRows={selectedRows}
        onClose={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
}
