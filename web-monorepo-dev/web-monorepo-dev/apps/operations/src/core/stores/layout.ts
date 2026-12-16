import { createStore } from "../helpers/createStore";

export type LayoutStore = {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
};

export const layoutStore = createStore<LayoutStore>({
  sidebarOpen: false,
  sidebarCollapsed: false,
});
