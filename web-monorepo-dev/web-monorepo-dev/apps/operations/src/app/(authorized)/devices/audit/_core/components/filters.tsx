"use client";

import { Combobox } from "@nclarity/ui";
import { Corporate, User } from "@nclarityai/contracts";
import { useMemo } from "react";

import { useGetCorporationQuery } from "@/app/(authorized)/devices/_core/hooks/useGetCorporationQuery";
import { useGetAllCorporationsQuery } from "@/core/queries/useGetAllAccounts.queries";
import { useDeviceAuditStore } from "../store";

export function CorporationFilter(props: {
  corporations: (Corporate & { user: User | null })[];
}) {
  const { corporations: initialData } = props;
  const corporationsQuery = useGetAllCorporationsQuery(true, {
    initialData,
  });
  const corporation = useDeviceAuditStore((state) => state.selectedCorporation);
  const setCorporation = useDeviceAuditStore(
    (state) => state.setSelectedCorporation,
  );
  const setBuilding = useDeviceAuditStore((state) => state.setSelectedBuilding);

  const corporationOptions = useMemo(() => {
    const options: { value: string; label: string }[] = [];

    if (!corporationsQuery.data) {
      return options;
    }

    options.push(
      ...corporationsQuery.data.map((corporation) => ({
        value: `${corporation.id}`,
        label: corporation.companyName ?? "",
      })),
    );

    return options;
  }, [corporationsQuery.data]);

  if (!corporationsQuery.data) {
    return null;
  }

  return (
    <Combobox
      className="flex"
      options={corporationOptions}
      value={corporation ? `${corporation.id}` : ""}
      label="Select a corporation (required)"
      placeholder="Choose a corporation to view devices..."
      onChange={(value) => {
        if (!value) {
          setCorporation();
          setBuilding();
        } else {
          setCorporation(
            corporationsQuery.data?.find(
              (corporation) => `${corporation.id}` === value,
            ),
          );
          setBuilding();
        }
      }}
    />
  );
}

export function BuildingFilter() {
  const corporation = useDeviceAuditStore((state) => state.selectedCorporation);
  const building = useDeviceAuditStore((state) => state.selectedBuilding);
  const setBuilding = useDeviceAuditStore((state) => state.setSelectedBuilding);
  const corporationQuery = useGetCorporationQuery(corporation?.id?.toString(), {
    equipment: true,
  });

  const buildings = useMemo(() => {
    if (!corporationQuery.data) {
      return [];
    }

    return corporationQuery.data.customers
      .map((customer) => customer.customerBuildings)
      .flat();
  }, [corporationQuery.data]);

  const buildingOptions = useMemo(() => {
    const options = [{ value: "all", label: "All Buildings" }];

    if (!corporationQuery.data) {
      return options;
    }

    if (!buildings.length) {
      return options;
    }

    options.push(
      ...buildings.map((building) => ({
        value: building.id,
        label: building.name,
      })),
    );

    return options;
  }, [corporationQuery.data, buildings]);

  return (
    <Combobox
      className="flex"
      options={buildingOptions}
      value={!building ? "all" : building.id}
      label="Select a building..."
      placeholder="Search building..."
      disabled={!corporation}
      aria-disabled={!corporation}
      onChange={(value) => {
        if (!value) {
          setBuilding();
        } else {
          setBuilding(buildings.find((building) => building.id === value));
        }
      }}
    />
  );
}
