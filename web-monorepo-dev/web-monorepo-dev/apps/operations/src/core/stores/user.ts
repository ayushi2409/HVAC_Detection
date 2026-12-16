"use client";

import { createStore } from "../helpers/createStore";
import { OpsUserAttributes } from "../types";

export type UserStore =
  | {
      isAuthenticated: false;
      data: undefined;
    }
  | {
      isAuthenticated: true;
      data: OpsUserAttributes;
    };

export const getUserFromLocalStorage = (): UserStore => {
  if (typeof window !== "undefined") {
    const item = localStorage.getItem("current_user");

    if (item) {
      return {
        isAuthenticated: true,
        data: JSON.parse(item),
      };
    }
  }

  return {
    isAuthenticated: false,
    data: undefined,
  };
};

export const userStore = createStore<UserStore>(getUserFromLocalStorage());
