import { useMutation } from "@tanstack/react-query";
import { useFormContext } from "react-hook-form";

import { useGetRulesQuery } from "@/app/(private)/insights/_core/hooks/customInsights.queries";
import { useGetAllEquipmentQuery } from "@/core/queries/equipment.queries";
import queryClient from "../../../config/queryClient";
import useAuthenticationContext from "../../../core/contexts/Authentication/useAuthenticationContext";
import { useFeedbackMessagesContext } from "../../../core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { preferencesKeys } from "../../../core/factories/queryKeys.factory";
import { useGetUserPreferencesQuery } from "../../../core/queries/preferences.queries";
import PreferencesUsersService from "../../../core/services/preferences.service";
import { getDefaultFormValues } from "../core/getDefaultValues";

export function useDeleteScheduleMutation() {
  const { user } = useAuthenticationContext();
  const rulesQuery = useGetRulesQuery();
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const preferencesQuery = useGetUserPreferencesQuery(user.data?.id as number);
  const equipmentsQuery = useGetAllEquipmentQuery();
  const { reset } = useFormContext();

  return useMutation({
    mutationFn: (scheduleId: string) =>
      PreferencesUsersService.deleteUserSchedulePreference(
        user.data?.id ?? -1,
        scheduleId,
      ),
    mutationKey: ["deleteSchedule"],
    onError: () => {
      setFeedbackMessagesState({
        message:
          "Unable to delete user schedule preferences. Please try again.",
        open: true,
        variant: "error",
      });
      queryClient.invalidateQueries(
        preferencesKeys.detail(user.data?.id ?? -1),
      );
    },
    onSuccess: () => {
      preferencesQuery.refetch().then((response) => {
        reset(
          getDefaultFormValues(
            response.data?.data,
            rulesQuery.data,
            equipmentsQuery.data?.data,
          ),
        );
      });
    },
  });
}
