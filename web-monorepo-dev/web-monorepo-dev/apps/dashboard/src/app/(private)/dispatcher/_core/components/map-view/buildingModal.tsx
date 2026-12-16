"use client";

import {
  Appear,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@nclarity/ui";
import { useSyncExternalStore } from "use-sync-external-store/shim";

import { buildingDetailPopupStore } from "../../hooks/buildingDetailStore";
import { PopupContent } from "./popupContent";

export function BuildingModal() {
  const buildingPopupState = useSyncExternalStore(
    buildingDetailPopupStore.subscribe,
    buildingDetailPopupStore.getState,
  );

  return (
    <Dialog
      modal
      open={buildingPopupState.shouldShow}
      onOpenChange={() => {
        buildingDetailPopupStore.setState((_state) => ({
          shouldShow: false,
          data: undefined,
        }));
      }}
    >
      <Appear open={buildingPopupState.shouldShow}>
        <DialogContent className="flex w-full max-w-6xl flex-col">
          <DialogHeader className="flex justify-between">
            <DialogTitle className="m-0 text-xl">Building Details</DialogTitle>
          </DialogHeader>
          <DialogDescription
            asChild
            className="max-h-[600px] w-[65vw] max-w-6xl overflow-y-auto"
          >
            <PopupContent building={buildingPopupState.building} />
          </DialogDescription>
        </DialogContent>
      </Appear>
    </Dialog>
  );
}
