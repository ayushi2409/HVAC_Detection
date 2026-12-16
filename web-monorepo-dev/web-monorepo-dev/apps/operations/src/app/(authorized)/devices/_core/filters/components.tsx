"use client";

import { Combobox, TextField } from "@nclarity/ui";
import { Corporate, User } from "@nclarityai/contracts";
import { Fragment, useMemo } from "react";

import { useGetAllCorporationsQuery } from "@/core/queries/useGetAllAccounts.queries";
import {
  BuildingFiltersStore,
  getTodayDate,
  selectIsRangeOutOfOrder,
} from "./store";
import { useCorporationBuildings } from "./useCorporationBuildings";

export type CorporationWithUser = Corporate & { user: User | null };

export function CorporationFilter(props: {
  store: BuildingFiltersStore;
  corporations: CorporationWithUser[];
}) {
  const { corporations: initialData, store: useStore } = props;
  const corporationsQuery = useGetAllCorporationsQuery(true, {
    initialData,
  });
  const corporation = useStore((state) => state.selectedCorporation);
  const setCorporation = useStore((state) => state.setSelectedCorporation);
  const setBuilding = useStore((state) => state.setSelectedBuilding);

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

  const handleCorporationChange = (value: string) => {
    setBuilding();
    setCorporation(
      corporationsQuery.data?.find(
        (corporation) => `${corporation.id}` === value,
      ),
    );
  };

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
      onChange={handleCorporationChange}
    />
  );
}

export function BuildingFilter(props: { store: BuildingFiltersStore }) {
  const { store: useStore } = props;
  const building = useStore((state) => state.selectedBuilding);
  const setBuilding = useStore((state) => state.setSelectedBuilding);
  const { selectedCorporation, corporationQuery, buildings } =
    useCorporationBuildings(useStore);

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

  const handleBuildingChange = (value: string) => {
    setBuilding(buildings.find((building) => building.id === value));
  };

  return (
    <Combobox
      className="flex"
      options={buildingOptions}
      value={!building ? "all" : building.id}
      label="Select a building..."
      placeholder="Search building..."
      disabled={!selectedCorporation}
      aria-disabled={!selectedCorporation}
      onChange={handleBuildingChange}
    />
  );
}

export function DateRangeFilter(props: {
  store: BuildingFiltersStore;
  // Prefixes the input ids so multiple screens keep unique label targets.
  idPrefix: string;
}) {
  const { store: useStore, idPrefix } = props;
  const corporation = useStore((state) => state.selectedCorporation);
  const startDate = useStore((state) => state.startDate);
  const endDate = useStore((state) => state.endDate);
  const isRangeOutOfOrder = useStore(selectIsRangeOutOfOrder);
  const setStartDate = useStore((state) => state.setStartDate);
  const setEndDate = useStore((state) => state.setEndDate);

  // Neither end of the range can be in the future; a typed-in value can still
  // break the order, which the message below reports.
  const today = getTodayDate();

  return (
    <Fragment>
      <TextField
        id={`${idPrefix}-start-date`}
        className="mb-0"
        margin="dense"
        fieldSize="small"
        label="Start date"
        type="date"
        value={startDate ?? ""}
        max={today}
        disabled={!corporation}
        invalid={isRangeOutOfOrder}
        onChange={(event) => setStartDate(event.target.value)}
      />
      <TextField
        id={`${idPrefix}-end-date`}
        className="mb-0"
        margin="dense"
        fieldSize="small"
        label="End date"
        type="date"
        value={endDate ?? ""}
        max={today}
        disabled={!corporation}
        invalid={isRangeOutOfOrder}
        onChange={(event) => setEndDate(event.target.value)}
      />
      {isRangeOutOfOrder && corporation ? (
        <p className="m-0 w-full text-sm text-red-600">
          End date must be on or after the start date. Pick a valid range to
          load the data.
        </p>
      ) : null}
    </Fragment>
  );
}

export function BuildingFiltersBar(props: {
  store: BuildingFiltersStore;
  corporations: CorporationWithUser[];
  idPrefix: string;
  showDateRange?: boolean;
}) {
  const { store, corporations, idPrefix, showDateRange = true } = props;

  return (
    <div className="mt-4 flex flex-col space-y-4 md:flex-row md:flex-wrap md:items-end md:gap-4 md:space-x-0 md:space-y-0">
      <CorporationFilter store={store} corporations={corporations} />
      <BuildingFilter store={store} />
      {showDateRange ? (
        <DateRangeFilter store={store} idPrefix={idPrefix} />
      ) : null}
    </div>
  );
}
