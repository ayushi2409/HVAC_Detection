"use client";

import { Appear, Button, TextButton, TextField } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import { Controller } from "react-hook-form";

import { useAssetMappingGuard } from "@/app/(private)/(jobs-tasks)/_core/hooks/use-asset-mapping-guard";
import { CreateTaskSheet } from "@/app/(private)/(jobs-tasks)/tasks/_core/components/create-task-sheet";
import { useReviewAlert } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useReviewAlert";
import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";
import { useInsightDetail } from "@/features/insights/hooks/useInsightDetail";
import { useSendEmail } from "@/features/insights/hooks/useSendEmail";
import type { RuleInsight } from "../aiFaults.api";
import { buildTaskDescriptionFromInsight } from "../insights-helpers";
import { getAiFaultsQueryDefinition } from "../queries";
import { MarkReviewedConfirmModal } from "./mark-reviewed-confirm-modal";

export function ActiveInsightRuleActions(props: { row: RuleInsight }) {
  const { row } = props;
  const [isMarkReviewedOpen, setIsMarkReviewedOpen] = useState(false);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const isJobsTasksEnabled = useFeatureFlag("jobs_tasks_enablement", false);
  const queryClient = useQueryClient();
  const { queryKey } = getAiFaultsQueryDefinition();

  const { resolveAlertMutation } = useInsightDetail({
    equipmentId: row.equipmentId,
    alertId: row.id,
  });
  const reviewAlertMutation = useReviewAlert({
    equipmentId: row.equipmentId,
    alertId: row.id,
  });
  const {
    form,
    onSubmit,
    sendEmailAlertMutation,
    shouldShowInput,
    setShouldShowInput,
  } = useSendEmail({ equipmentId: row.equipmentId });
  const { checkAndRun, isChecking } = useAssetMappingGuard();

  const refreshActiveInsights = () => {
    queryClient.invalidateQueries({ queryKey, exact: false });
  };

  const areMutationsLoading =
    reviewAlertMutation.isLoading || resolveAlertMutation.isLoading;

  return (
    <React.Fragment>
      <div className="flex w-full flex-col items-end gap-2 sm:w-auto">
        <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
          <TextButton
            type="button"
            variant="secondary"
            size="medium"
            className="bg-transparent text-black/80"
            disabled={areMutationsLoading}
            onClick={() => setShouldShowInput(!shouldShowInput)}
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
                checkAndRun(row.equipment_details.id, () =>
                  setIsCreateTaskOpen(true),
                )
              }
            >
              Create Task
            </Button>
          ) : null}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="filled"
                size="medium"
                className="min-w-[120px]"
                disabled={areMutationsLoading}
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
                onSelect={() => {
                  resolveAlertMutation.mutate(
                    {
                      alertId: row.id,
                      deviceId: row.deviceId,
                      ruleId: row.ruleId,
                      equipmentId: row.equipmentId,
                    },
                    { onSuccess: refreshActiveInsights },
                  );
                }}
              >
                Resolve
              </DropdownMenuItem>
              <DropdownMenuItem
                className="!py-2 !text-sm"
                onSelect={() => setIsMarkReviewedOpen(true)}
              >
                Reviewed
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {shouldShowInput ? (
          <Appear open={shouldShowInput}>
            <form
              className="flex items-baseline justify-end gap-2"
              onSubmit={onSubmit}
            >
              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <TextField
                    ref={field.ref}
                    isRequired
                    className="mt-2 h-5"
                    placeholder="Enter email address"
                    name={field.name}
                    value={field.value}
                    invalid={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    onChange={field.onChange}
                  />
                )}
              />
              <Button
                isLoading={sendEmailAlertMutation.isLoading}
                type="submit"
              >
                Send email
              </Button>
              <Button
                type="button"
                variant="outlined"
                onClick={() => setShouldShowInput(false)}
              >
                Cancel
              </Button>
            </form>
          </Appear>
        ) : null}
      </div>

      <MarkReviewedConfirmModal
        open={isMarkReviewedOpen}
        onOpenChange={setIsMarkReviewedOpen}
        onConfirm={() =>
          reviewAlertMutation
            .mutateAsync({
              alertId: row.id,
              equipmentId: row.equipmentId,
              ruleId: row.ruleId,
            })
            .then(
              () => {
                refreshActiveInsights();

                return true;
              },
              () => false,
            )
        }
      />

      <CreateTaskSheet
        mode="locked"
        open={isCreateTaskOpen}
        origin="FROM_INSIGHT"
        originId={row.id}
        description={buildTaskDescriptionFromInsight(row)}
        equipment={{
          buildingId: row.equipment_details.building.id,
          buildingName: row.equipment_details.building.name,
          equipmentId: row.equipment_details.id,
          equipmentName: row.equipment_details.name,
        }}
        onOpenChange={setIsCreateTaskOpen}
      />
    </React.Fragment>
  );
}
