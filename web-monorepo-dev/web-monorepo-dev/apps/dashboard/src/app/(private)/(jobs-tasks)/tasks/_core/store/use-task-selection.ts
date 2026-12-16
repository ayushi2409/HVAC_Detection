import { create } from "zustand";

import type { TaskListItem } from "../types/task-list";

export type TaskSelectionStore = {
  selectedTasks: TaskListItem[];
  clearGridSelection: () => void;
  refreshGrid: () => void;
};

export const useTaskSelectionStore = create<TaskSelectionStore>()(() => ({
  selectedTasks: [],
  clearGridSelection: () => undefined,
  refreshGrid: () => undefined,
}));

export const setSelectedTasks = (tasks: TaskListItem[]) => {
  useTaskSelectionStore.setState({ selectedTasks: tasks });
};

// `TasksTable` owns the ag-grid API (AgTable forwards no ref), so it
// registers the actual deselect implementation here on mount; callers
// elsewhere (e.g. the layout header's clear button) can invoke it without
// needing a reference to the grid.
export const registerClearGridSelection = (clear: () => void) => {
  useTaskSelectionStore.setState({ clearGridSelection: clear });
};

export const clearTaskSelection = () => {
  useTaskSelectionStore.getState().clearGridSelection();
  useTaskSelectionStore.setState({ selectedTasks: [] });
};

export const registerRefreshTasksGrid = (refresh: () => void) => {
  useTaskSelectionStore.setState({ refreshGrid: refresh });
};

export const refreshTasksGrid = () => {
  useTaskSelectionStore.getState().refreshGrid();
};
