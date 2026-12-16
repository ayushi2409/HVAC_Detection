import { create } from "zustand";

type JobsGridStore = {
  refreshGrid: () => void;
};

export const useJobsGridStore = create<JobsGridStore>()(() => ({
  refreshGrid: () => undefined,
}));

export const registerRefreshJobsGrid = (refresh: () => void) => {
  useJobsGridStore.setState({ refreshGrid: refresh });
};

export const refreshJobsGrid = () => {
  useJobsGridStore.getState().refreshGrid();
};
