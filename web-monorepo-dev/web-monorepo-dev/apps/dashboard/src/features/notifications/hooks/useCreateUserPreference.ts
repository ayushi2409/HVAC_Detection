import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRef } from "react";
import { useForm } from "react-hook-form";

import { useGetRulesQuery } from "@/app/(private)/insights/_core/hooks/customInsights.queries";
import useAuthenticationContext from "../../../core/contexts/Authentication/useAuthenticationContext";
import { useGetAllEquipmentQuery } from "../../../core/queries/equipment.queries";
import { useGetUserPreferencesQuery } from "../../../core/queries/preferences.queries";
import PreferencesUsersService, {
  CreateUserPreferencesResponseData,
} from "../../../core/services/preferences.service";
import { getSchedulesPayload } from "../core/buildInitialSchedules";
import { getDefaultFormValues } from "../core/getDefaultValues";
import {
  UserPreferencesCreationPayloadSchema,
  UserPreferencesFormValues,
  userPreferencesSchema,
} from "../validations/userPreferenceValidationsForm";

export function useUserPreferences() {
  const rulesQuery = useGetRulesQuery({
    select: (data) => data.filter((rule) => !rule.isCbmEnabled),
    notifyOnChangeProps: ["data"],
  });
  const { user } = useAuthenticationContext();
  const preferencesQuery = useGetUserPreferencesQuery(user.data?.id as number);
  const equipmentsQuery = useGetAllEquipmentQuery();
  const toastId = useRef<string | number>("");

  const form = useForm<UserPreferencesFormValues>({
    resolver: zodResolver(userPreferencesSchema),
    defaultValues: getDefaultFormValues(
      preferencesQuery.data?.data,
      rulesQuery.data,
      equipmentsQuery.data?.data,
    ),
  });

  const preferencesMutation = useMutation<
    CreateUserPreferencesResponseData,
    unknown,
    UserPreferencesCreationPayloadSchema
  >({
    mutationFn: (values) =>
      PreferencesUsersService.upsertUserPreferences(
        user.data?.id as number,
        values,
      ),
    mutationKey: ["createUserPreferences"],
    onMutate: () => {
      toastId.current = toast.loading("Creating user preferences");
    },
    onSuccess: () => {
      toast.success("User preferences created successfully", {
        id: toastId.current,
      });
      preferencesQuery.refetch().then((response) => {
        form.reset(
          getDefaultFormValues(
            response.data?.data,
            rulesQuery.data,
            equipmentsQuery.data?.data,
          ),
        );
      });
    },
    onError: () => {
      toast.error("Unable to create user preferences, please try again", {
        id: toastId.current,
      });
    },
  });

  const onSubmit = (values: UserPreferencesFormValues) => {
    const insightsEnabled = values.insights
      ?.filter((insight) => insight.enabled)
      .map((insight) => ({
        id: insight.id ? insight.id : undefined,
        mongoRuleId: insight.mongoRuleId,
        name: insight.name,
        severity: insight.severity,
        enabled: insight.enabled,
      }));

    const equipmentEnabled =
      values.selectedEquipment?.flatMap(
        (customer) =>
          customer.buildings?.flatMap((building) =>
            building.equipment
              ?.filter((equipment) => equipment.enabled) // Only take enabled equipment
              .map((equipment) => equipment.id),
          ) ?? [],
      ) ?? [];

    const payload: UserPreferencesCreationPayloadSchema = {
      emailNotify: values.emailNotify,
      schedule: getSchedulesPayload(
        values.schedules,
        Number(values.utcOffset) ?? -8,
      ),
      insights: !insightsEnabled?.length ? undefined : insightsEnabled,
      selectedEquipment: equipmentEnabled as string[],
      aiSeverities: values.autonomousSeverities,
    };

    preferencesMutation.mutate(payload);
  };

  const resetForm = () => {
    const defaultValues = getDefaultFormValues(
      preferencesQuery.data?.data,
      rulesQuery.data,
      equipmentsQuery.data?.data,
    );

    form.reset(defaultValues);
  };

  return {
    form,
    preferencesMutation,
    onSubmit,
    preferencesQuery,
    resetForm,
  };
}
