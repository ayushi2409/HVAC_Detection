import { create } from "zustand";

type JobsTasksSearchStore = {
  search: string;
};

export const useJobsTasksSearchStore = create<JobsTasksSearchStore>()(() => ({
  search: "",
}));

export const setJobsTasksSearch = (search: string) => {
  useJobsTasksSearchStore.setState({ search });
};
