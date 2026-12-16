import { createStore } from "@/core/helpers/createStore";

export type ScoreCardStore = {
  shouldOpen: boolean;
  data?: {
    equipmentId: string;
    buildingId: string;
  };
};

export const scoreCardStore = createStore<ScoreCardStore>({
  shouldOpen: false,
});
