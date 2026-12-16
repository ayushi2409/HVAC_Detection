"use client";

import { VirtualizedList } from "@nclarity/ui";
import { DeviceInitialConfig } from "@nclarityai/contracts";
import { create } from "zustand";

import { DeviceConfigItem } from "@/app/(authorized)/devices/config/_core/components/item";
import { useGetDeviceConfigList } from "@/app/(authorized)/devices/config/_core/queries/useGetDeviceConfigList";

type FilterStore = {
  filter: string;
  setFilter: (value: string) => void;
  resetFilter: () => void;
};

export const useFilterStore = create<FilterStore>()((set) => ({
  filter: "",
  setFilter: (value: string) => set({ filter: value }),
  resetFilter: () => set({ filter: "" }),
}));

export function DeviceConfigList() {
  const filter = useFilterStore((state) => state.filter);
  const devicesConfigData = useGetDeviceConfigList(filter);

  const records = devicesConfigData.data || [];

  return (
    <ul className="list-none divide-x-0 divide-y-2 divide-solid divide-gray-100 rounded-md border border-solid border-gray-100 bg-white p-0 shadow-md">
      <VirtualizedList
        items={records}
        itemHeight={80}
        containerHeight={700}
        renderItem={(item, index) => (
          <DeviceConfigItem key={index} item={item as DeviceInitialConfig} />
        )}
      />
    </ul>
  );
}
