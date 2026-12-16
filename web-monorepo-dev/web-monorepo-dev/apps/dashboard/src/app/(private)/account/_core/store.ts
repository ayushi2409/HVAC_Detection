import { create } from "zustand";

import { PelicanSite } from "./services";

export type PelicanSitesStore = {
  sites: PelicanSite[];
  integrationId: string | null;
  isConnectPelicanModalOpen: boolean;
  setSites: (sites: PelicanSite[]) => void;
  setIntegrationId: (id: string | null) => void;
  setIsConnectPelicanModalOpen: (open: boolean) => void;
};

export const usePelicanSitesStore = create<PelicanSitesStore>((set) => ({
  sites: [],
  integrationId: null,
  isConnectPelicanModalOpen: false,
  setSites: (sites: PelicanSite[]) => set({ sites }),
  setIntegrationId: (integrationId: string | null) => set({ integrationId }),
  setIsConnectPelicanModalOpen: (isConnectPelicanModalOpen: boolean) =>
    set({ isConnectPelicanModalOpen }),
}));
