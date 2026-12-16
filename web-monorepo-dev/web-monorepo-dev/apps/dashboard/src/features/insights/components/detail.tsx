"use client";

import {
  convertToRuleBasedCondition,
  makeHumanReadableString,
} from "@nclarity/shared";
import {
  AlertSeverityIcon,
  Appear,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
} from "@nclarity/ui";
import { XMarkIcon as CloseOutlined } from "@heroicons/react/24/outline";
import { Controller } from "react-hook-form";

import { severityColors } from "@/app/(private)/dispatcher/_core/hooks/useEquipmentStatus";
import { getBuildingInfo } from "@/app/(private)/equipment/[equipmentId]/details/_core/helpers";
import { useReviewAlert } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useReviewAlert";
import { useInsightDetail } from "../hooks/useInsightDetail";
import { useSendEmail } from "../hooks/useSendEmail";
import { AlertHistoryList } from "./alertHistoryList";

export function InsightDetailModal() {
  const {
    form,
    onSubmit,
    sendEmailAlertMutation,
    shouldShowInput,
    setShouldShowInput,
  } = useSendEmail();
  const {
    alertHistoryDialogState,
    selectedAlert,
    resolveAlertMutation,
    equipmentQuery,
  } = useInsightDetail();

  const reviewAlertMutation = useReviewAlert();

  if (!selectedAlert) return null;

  const severityColorKey = convertToRuleBasedCondition(
    selectedAlert.alert.severity,
  );

  const areMutationsLoading =
    reviewAlertMutation.isLoading || resolveAlertMutation.isLoading;

  return (
    <Dialog
      open={alertHistoryDialogState.open}
      onOpenChange={() => {
        if (areMutationsLoading) return;

        alertHistoryDialogState.setClose();
      }}
    >
      <DialogContent className="max-h-[500px] min-h-[400px] min-w-[600px] p-4">
        <DialogTitle className="-m-4 flex min-w-[600px] items-center justify-between rounded-t-md bg-gray-200 p-4">
          Insight Detail & History
          <IconButton
            variant="outlined"
            disabled={areMutationsLoading}
            onClick={alertHistoryDialogState.setClose}
          >
            <CloseOutlined className="h-6 w-6" />
          </IconButton>
        </DialogTitle>
        <div className="mt-8 grid grid-cols-6 items-center gap-3">
          <div className="col-span-1">
            <AlertSeverityIcon
              className="text-[5.25rem]"
              fill={severityColors[severityColorKey]}
            />
          </div>
          <div className="col-span-3 space-x-0 space-y-2">
            <h1 className="m-0 overflow-hidden text-ellipsis whitespace-nowrap text-2xl font-normal">
              {selectedAlert?.alert.name}
            </h1>
            <h2 className="m-0 text-base font-normal">
              {makeHumanReadableString(selectedAlert?.alert.severity ?? "")}
            </h2>
            <p className="m-0 text-xs font-normal">
              {getBuildingInfo(equipmentQuery.data).info}
            </p>
            <p className="m-0 text-xs font-normal">
              {getBuildingInfo(equipmentQuery.data).address}
            </p>
          </div>
          <div className="col-span-2 flex flex-col items-center justify-center gap-2">
            <Button
              className="w-4/5"
              disabled={areMutationsLoading}
              onClick={() => {
                reviewAlertMutation.mutate({
                  alertId: selectedAlert.id,
                  equipmentId: selectedAlert.equipmentId,
                  ruleId: selectedAlert.ruleId,
                });
              }}
            >
              Review
            </Button>
            <Button
              className="w-4/5"
              disabled={areMutationsLoading}
              onClick={() => {
                resolveAlertMutation.mutate({
                  alertId: selectedAlert.id,
                  deviceId: selectedAlert.deviceId,
                  ruleId: selectedAlert.ruleId,
                  equipmentId: selectedAlert.equipmentId,
                });
              }}
            >
              Resolve
            </Button>
            {!shouldShowInput ? (
              <Button
                className="w-4/5"
                disabled={areMutationsLoading}
                onClick={() => setShouldShowInput(!shouldShowInput)}
              >
                Send Email
              </Button>
            ) : null}
          </div>
        </div>
        {shouldShowInput ? (
          <Appear open={shouldShowInput}>
            <form
              className="-ml-5 mt-5 flex w-full items-baseline justify-end gap-2"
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
        <AlertHistoryList
          alertId={selectedAlert?.id}
          ruleId={selectedAlert?.ruleId ?? ""}
          equipmentId={selectedAlert?.equipmentId ?? ""}
          profileId={equipmentQuery.data?.documentId ?? ""}
        />
      </DialogContent>
    </Dialog>
  );
}
