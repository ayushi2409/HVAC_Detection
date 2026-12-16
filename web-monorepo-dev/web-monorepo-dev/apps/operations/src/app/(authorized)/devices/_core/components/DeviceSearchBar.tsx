"use client";

import { TextField } from "@nclarity/ui";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/solid";
import React, { useEffect, useState } from "react";

import { useDevicesSearchStore } from "../store/devicesSearch";

const DEVICE_SEARCH_DEBOUNCE_MS = 300;

export function DevicesSearchBar() {
  const [searchText, setSearchText] = useState("");
  const setQuickFilterText = useDevicesSearchStore((s) => s.setQuickFilterText);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setQuickFilterText(searchText);
    }, DEVICE_SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(id);
  }, [searchText, setQuickFilterText]);

  return (
    <div className="relative w-64">
      <TextField
        type="text"
        placeholder="Search MAC / Device / Building"
        value={searchText}
        icon={<MagnifyingGlassIcon className="h-5 w-5" />}
        iconPosition="start"
        fieldSize="medium"
        margin="dense"
        className="mb-0 !pt-0"
        inputClassName={searchText ? "pr-10" : ""}
        onChange={(e) => setSearchText(e.target.value)}
      />
      {searchText.length > 0 ? (
        <button
          type="button"
          className="absolute inset-y-0 right-2 z-10 flex items-center rounded border-0 bg-transparent p-0.5 text-gray-400 hover:text-gray-600 focus:outline-none"
          aria-label="Clear search"
          onClick={() => setSearchText("")}
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      ) : null}
    </div>
  );
}

export default DevicesSearchBar;
