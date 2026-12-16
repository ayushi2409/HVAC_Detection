export type VpmTask = {
  id: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
  isCompleted: boolean;
  completedAt: string | null;
  completedById: number | null;
};
