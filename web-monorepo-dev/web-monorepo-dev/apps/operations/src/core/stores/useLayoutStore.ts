import { useSyncExternalStore } from "react";

import { layoutStore } from "./layout";

export const useLayoutStore = () =>
  useSyncExternalStore(
    layoutStore.subscribe,
    layoutStore.getState,
    layoutStore.getState,
  );
