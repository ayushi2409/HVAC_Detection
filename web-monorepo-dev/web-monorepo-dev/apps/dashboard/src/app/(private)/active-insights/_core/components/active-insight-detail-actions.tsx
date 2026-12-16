"use client";

import { Button, TextButton } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import React, { useState } from "react";

import { useAssetMappingGuard } from "@/app/(private)/(jobs-tasks)/_core/hooks/use-asset-mapping-guard";
import { CreateTaskSheet } from "@/app/(private)/(jobs-tasks)/tasks/_core/components/create-task-sheet";
import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";
import type { AiFaultEquipmentDetails } from "../aiFaults.api";
import { useActiveInsightMutations } from "../hooks/useActiveInsightMutations";
import { MarkReviewedConfirmModal } from "./mark-reviewed-confirm-modal";
import { ResolveInsightModal } from "./resolve-insight-modal";
import { SendEmailModal } from "./send-email-modal";

export function ActiveInsightDetailActions(props: {
  apiFaultId: number;
  deviceId: string;
  detectedAt: string;
  isReviewed: boolean;
  isResolved: boolean;
  instructions: string | null;
  equipmentDetails: AiFaultEquipmentDetails;
  taskDescription: string;
}) {
  const {
    apiFaultId,
    deviceId,
    detectedAt,
    isReviewed,
    isResolved,
    instructions,
    equipmentDetails,
    taskDescription,
  } = props;
  const [isResolveOpen, setIsResolveOpen] = useState(false);
  const [isMarkReviewedOpen, setIsMarkReviewedOpen] = useState(false);
  const [isSendEmailOpen, setIsSendEmailOpen] = useState(false);
  const [isMarkAsOpen, setIsMarkAsOpen] = useState(false);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const isJobsTasksEnabled = useFeatureFlag("jobs_tasks_enablement", false);
  const { confirmMarkReviewed, confirmResolve } = useActiveInsightMutations(
    apiFaultId,
    deviceId,
  );
  const { checkAndRun, isChecking } = useAssetMappingGuard();

  return (
    <React.Fragment>
      <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
        <TextButton
          type="button"
          variant="secondary"
          size="medium"
          className="bg-transparent text-black/80"
          onClick={() => setIsSendEmailOpen(true)}
        >
          Send Email
        </TextButton>
        {isJobsTasksEnabled ? (
          <Button
            type="button"
            variant="outlined"
            size="medium"
            className="min-w-[120px]"
            isLoading={isChecking}
            onClick={() =>
              checkAndRun(equipmentDetails.id, () => setIsCreateTaskOpen(true))
            }
          >
            Create Task
          </Button>
        ) : null}
        {!isResolved ? (
          <DropdownMenu
            open={isMarkAsOpen}
            modal={false}
            onOpenChange={setIsMarkAsOpen}
          >
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="filled"
                size="medium"
                className="min-w-[120px]"
                aria-label="Mark insight as"
              >
                Mark as
                <ChevronDownIcon className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="min-w-[10rem] gap-0 p-1"
              onCloseAutoFocus={(event) => event.preventDefault()}
            >
              <DropdownMenuItem
                className="!py-2 !text-sm"
                onSelect={() => setIsResolveOpen(true)}
              >
                Resolve
              </DropdownMenuItem>
              {!isReviewed ? (
                <DropdownMenuItem
                  className="!py-2 !text-sm"
                  onSelect={() => setIsMarkReviewedOpen(true)}
                >
                  Reviewed
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>

      <MarkReviewedConfirmModal
        open={isMarkReviewedOpen}
        onOpenChange={setIsMarkReviewedOpen}
        onConfirm={confirmMarkReviewed}
      />
      <ResolveInsightModal
        open={isResolveOpen}
        instructions={instructions}
        onOpenChange={setIsResolveOpen}
        onSubmit={confirmResolve}
      />
      <SendEmailModal
        open={isSendEmailOpen}
        faultId={apiFaultId}
        detectedAt={detectedAt}
        onOpenChange={setIsSendEmailOpen}
      />

      <CreateTaskSheet
        mode="locked"
        open={isCreateTaskOpen}
        origin="FROM_INSIGHT"
        originId={String(apiFaultId)}
        description={taskDescription}
        equipment={{
          buildingId: equipmentDetails.building.id,
          buildingName: equipmentDetails.building.name,
          equipmentId: equipmentDetails.id,
          equipmentName: equipmentDetails.name,
        }}
        onOpenChange={setIsCreateTaskOpen}
      />
    </React.Fragment>
  );
}
