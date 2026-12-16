"use client";

import {
  Appear,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@nclarity/ui";
import React, { memo } from "react";
import { useSyncExternalStore } from "use-sync-external-store/shim";

import { scoreCardStore } from "../../hooks/scoreCardStore";
import { ActionsAndRecommendations } from "./actionsAndRecommendations";
import { CustomerInformation } from "./customer";
import { EquipmentInfo } from "./equipment";
import { InsightsReviewed } from "./insightsReviewed";
import { InsightsTriggered } from "./insightsTriggered";
import { PulseStatus } from "./pulseStatus";

export const ScoreCard = memo(function ScoreCardComponent() {
  const scoreCardState = useSyncExternalStore(
    scoreCardStore.subscribe,
    scoreCardStore.getState,
  );

  const onClose = () =>
    scoreCardStore.setState(() => ({ shouldOpen: false, data: undefined }));

  return (
    <Dialog modal open={scoreCardState.shouldOpen} onOpenChange={onClose}>
      <Appear open={scoreCardState.shouldOpen}>
        <DialogContent className="flex w-full max-w-6xl flex-col">
          <DialogHeader className="flex justify-between">
            <DialogTitle className="m-0 text-xl">RTU Scorecard</DialogTitle>
          </DialogHeader>
          <DialogDescription asChild className="max-h-[650px] overflow-y-auto">
            <React.Fragment>
              <div className="w-ful grid grid-cols-2 gap-4">
                <CustomerInformation />
                <EquipmentInfo />
              </div>
              <div className="mt-6 grid w-full grid-cols-3 gap-4">
                <PulseStatus />
                <InsightsTriggered />
                <InsightsReviewed />
              </div>
              <ActionsAndRecommendations />
            </React.Fragment>
          </DialogDescription>
        </DialogContent>
      </Appear>
    </Dialog>
  );
});
