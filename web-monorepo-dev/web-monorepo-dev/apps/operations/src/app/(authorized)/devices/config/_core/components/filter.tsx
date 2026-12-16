"use client";

import { TextField } from "@nclarity/ui";
import { debounce } from "lodash";
import { ChangeEvent } from "react";

import { useFilterStore } from "@/app/(authorized)/devices/config/_core/components/list";

export function DevicesConfigFilter() {
  const setFilter = useFilterStore((state) => state.setFilter);

  const updateFilter = debounce((text) => {
    setFilter(text);
  }, 1000);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    updateFilter(e?.target?.value);
  };

  return (
    <TextField
      placeholder="Filter by Device ID or Corporate Name"
      className="w-64"
      onChange={handleChange}
    />
  );
}
