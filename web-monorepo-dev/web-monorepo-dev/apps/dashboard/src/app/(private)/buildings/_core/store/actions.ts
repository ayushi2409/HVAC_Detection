import { create } from "zustand";

type MarkedBuildingToDelete =
  | {
      shouldDelete: false;
    }
  | {
      shouldDelete: true;
      buildingId: string;
    };

export const useDeleteBuildingStore = create<MarkedBuildingToDelete>()(() => ({
  shouldDelete: false,
}));

export const markBuildingToDelete = (buildingId: string) => {
  useDeleteBuildingStore.setState({ shouldDelete: true, buildingId });
};

export const unmarkBuildingToDelete = () => {
  useDeleteBuildingStore.setState({ shouldDelete: false });
};
