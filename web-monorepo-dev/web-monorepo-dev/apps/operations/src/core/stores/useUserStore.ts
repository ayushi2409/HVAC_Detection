"use client";

import { useSyncExternalStore } from "react";

import { userStore } from "./user";

const initial = {
  isAuthenticated: false,
  data: undefined,
} as const;

export const useUserStore = () =>
  useSyncExternalStore(userStore.subscribe, userStore.getState, () => initial);
