import {
  deviceAlertsQueryKeys,
  makeHumanReadableString,
  useGetAlertsForEquipmentQuery,
} from "@nclarity/shared";
import { Button, TextButton, TextField } from "@nclarity/ui";
import { useQueryClient } from "@tanstack/react-query";
import { Controller } from "react-hook-form";
import { useSyncExternalStore } from "use-sync-external-store/shim";

import { useReviewAlert } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useReviewAlert";
import { useGetAllEquipmentQuery } from "@/core/queries/equipment.queries";
import { scoreCardStore } from "../../hooks/scoreCardStore";
import { useActionsAndRecommendations } from "../../hooks/useActionsAndRecommendations";

export function ActionsAndRecommendations() {
  const { shouldShowInput, setShouldShowInput, form, onSubmit } =
    useActionsAndRecommendations();
  const { data } = useSyncExternalStore(
    scoreCardStore.subscribe,
    scoreCardStore.getState,
  );
  const equipmentQuery = useGetAllEquipmentQuery();
  const equipment = equipmentQuery.data?.data.find(
    (equipment) => equipment.id === data?.equipmentId,
  );
  const alertsQuery = useGetAlertsForEquipmentQuery(equipment?.id ?? "");
  const alertReviewMutation = useReviewAlert();
  const queryClient = useQueryClient();

  if (!data) {
    return null;
  }

  const alertToShow = alertsQuery.data
    ? alertsQuery.data?.find(
        (alert) =>
          alert.alert.dispatcherAction === "truckDispatch" ||
          alert.alert.dispatcherAction === "serviceManagerReview",
      )?.alert.dispatcherAction
    : "No suggested dispatcher action";

  return (
    <div className="mt-6">
      <h4 className="text-brand mb-0">Suggested dispatcher action</h4>
      <p className="mt-0">{makeHumanReadableString(alertToShow ?? "none")}</p>
      <h4 className="text-brand mb-0 mt-4">Recommendations for technician</h4>
      {alertsQuery.data?.map((alert) => (
        <p key={alert.id} className="mb-2 mt-0">
          {alert.alert.recommendations}
        </p>
      ))}
      {!shouldShowInput && (alertsQuery.data?.length ?? 0) > 0 ? (
        <Button onClick={() => setShouldShowInput(true)}>Share findings</Button>
      ) : null}
      {shouldShowInput ? (
        <form
          noValidate
          className="flex items-start"
          autoComplete="off"
          onSubmit={(event) => {
            event.preventDefault();
            alertsQuery.data?.forEach((alert) => {
              alertReviewMutation.mutate({
                alertId: alert.id,
                equipmentId: alert.equipmentId,
                ruleId: alert.ruleId,
              });
            });

            if (equipment?.id) {
              queryClient.invalidateQueries({
                queryKey: deviceAlertsQueryKeys.list(equipment.id),
              });
            }

            onSubmit();
          }}
        >
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <TextField
                required
                fieldSize="small"
                label="Enter email address"
                type="email"
                invalid={!!fieldState.error}
                helperText={fieldState.error?.message}
                {...field}
              />
            )}
          />
          <Button type="submit" className="mx-4">
            Send Email
          </Button>
          <TextButton
            onClick={() => {
              setShouldShowInput(false);
              form.reset();
            }}
          >
            Cancel
          </TextButton>
        </form>
      ) : null}
    </div>
  );
}
