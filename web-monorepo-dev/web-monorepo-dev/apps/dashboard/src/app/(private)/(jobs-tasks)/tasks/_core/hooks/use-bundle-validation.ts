import type { TaskListItem } from "../types/task-list";

export const BUNDLE_VALIDATION_MESSAGE =
  "Only tasks from the same building and equipment, with no job already assigned, can be bundled together.";

export function useBundleValidation(selectedTasks: TaskListItem[]) {
  const buildingIds = new Set(selectedTasks.map((task) => task.building.id));
  const equipmentIds = new Set(selectedTasks.map((task) => task.equipment.id));
  const hasAssignedJob = selectedTasks.some((task) => task.job);

  const isInvalidCombination =
    selectedTasks.length >= 1 &&
    (buildingIds.size > 1 || equipmentIds.size > 1 || hasAssignedJob);

  const canBundle = selectedTasks.length >= 1 && !isInvalidCombination;

  return { canBundle, isInvalidCombination };
}
