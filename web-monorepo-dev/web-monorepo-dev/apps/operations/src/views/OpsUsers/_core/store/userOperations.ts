import { create } from "zustand";

import { OpsUserAttributes } from "@/core/types";

type UserOperationState = {
  isEditing: OpsUserAttributes | null;
  setEditing: (user: OpsUserAttributes | null) => void;

  userToDelete: OpsUserAttributes | null;
  setUserToDelete: (user: OpsUserAttributes | null) => void;
};

export const useUserOperationsStore = create<UserOperationState>((set) => ({
  isEditing: null,
  setEditing: (user) => set({ isEditing: user }),

  userToDelete: null,
  setUserToDelete: (user) => set({ userToDelete: user }),
}));
