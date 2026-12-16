"use client";

import { create } from "zustand";

import { GetMeResponseData } from "@/core/services/auth.service";

export type UserStore =
  | {
      isAuthenticated: false;
      data: undefined;
      update: (data: GetMeResponseData) => void;
      logout: () => void;
    }
  | {
      isAuthenticated: true;
      data: GetMeResponseData;
      update: (data: GetMeResponseData) => void;
      logout: () => void;
    };

export const useUserStore = create<UserStore>()((set) => ({
  isAuthenticated: false,
  data: undefined,
  update: (data: GetMeResponseData) =>
    set(() => ({ isAuthenticated: true, data })),
  logout: () => set(() => ({ isAuthenticated: false, data: undefined })),
}));
