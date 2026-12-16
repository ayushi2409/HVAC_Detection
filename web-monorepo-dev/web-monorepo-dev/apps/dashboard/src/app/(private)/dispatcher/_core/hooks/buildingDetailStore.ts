import atlas, { Map } from "azure-maps-control";

import { BuildingsWithCustomers } from "@/app/(private)/buildings/_core/client";
import { createStore } from "@/core/helpers/createStore";

type BuildingPopupOpenStore = {
  shouldShow: true;
  position: atlas.data.Position;
  building: BuildingsWithCustomers;
  map: atlas.Map;
};

type BuildingPopupClosedStore = {
  shouldShow: false;
  map?: Map;
  position?: undefined;
  building?: undefined;
};

export type BuildingDetailPopupStore =
  | BuildingPopupOpenStore
  | BuildingPopupClosedStore;

export const buildingDetailPopupStore = createStore<BuildingDetailPopupStore>({
  shouldShow: false,
});
