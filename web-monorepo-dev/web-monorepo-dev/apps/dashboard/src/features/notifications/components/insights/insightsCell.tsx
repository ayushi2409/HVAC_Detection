"use client";

import { makeHumanReadableString } from "@nclarity/shared";
import { SwitchField } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";
import clsx from "classnames";
import { Fragment } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { useGetRulesQuery } from "@/app/(private)/insights/_core/hooks/customInsights.queries";
import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { useGetAllEquipmentQuery } from "@/core/queries/equipment.queries";
import { useGetUserPreferencesQuery } from "@/core/queries/preferences.queries";
import PreferencesUsersService from "@/core/services/preferences.service";
import { getDefaultFormValues } from "@/features/notifications/core/getDefaultValues";

type InsightsCellProps = {
  alertName: string;
  severity: string;
  index: number;
};

export function InsightsCell({
  alertName,
  severity,
  index,
}: InsightsCellProps) {
  const className = clsx({
    "text-statusText-critical": severity === "critical",
    "text-statusText-moderate": severity === "moderate",
    "text-statusText-general": severity === "general",
  });
  const { user } = useAuthenticationContext();
  const { setValue, getValues } = useFormContext();
  const currentInsight = getValues(`insights.${index}`);
  const rulesQuery = useGetRulesQuery({
    refetchOnMount: true,
    select: (data) => data.filter((rule) => !rule.isCbmEnabled),
  });
  const preferencesQuery = useGetUserPreferencesQuery(user.data?.id as number);
  const equipmentsQuery = useGetAllEquipmentQuery();
  const { reset } = useFormContext();

  const currentUserId = user.data?.id as number;
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();

  const deleteInsightsMutation = useMutation({
    mutationFn: (currentInsightId: string) =>
      PreferencesUsersService.deleteUserInsightPreference(
        currentUserId,
        currentInsightId,
      ),
    mutationKey: ["deleteInsight"],
    onError: () => {
      setFeedbackMessagesState({
        message: "Unable to delete insight schedule. Please try again later.",
        open: true,
        variant: "error",
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        message: "Insight schedule deleted successfully.",
        open: true,
        variant: "success",
      });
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

  const handleDeleteInsight = (checked: boolean, severity: string) => {
    const formattedSeverity =
      severity.charAt(0).toUpperCase() + severity.slice(1);
    const severityIsEnabled = getValues(`activeSeverity${formattedSeverity}`);

    if (!checked) {
      if (currentInsight.id) {
        deleteInsightsMutation.mutate(currentInsight.id);
      }

      return;
    }

    if (!severityIsEnabled) {
      setValue(`activeSeverity${formattedSeverity}`, true);
    }
  };

  return (
    <Fragment>
      <td className="px-6 py-1 text-base">{alertName}</td>
      <td className={`${className} px-6 py-1`}>
        {makeHumanReadableString(severity)}
      </td>
      <td className="flex items-center justify-center px-6 py-1">
        <Controller
          name={`insights.${index}.enabled`}
          render={({ field }) => {
            return (
              <SwitchField
                ref={field.ref}
                className="m-2"
                checked={field.value}
                onBlur={field.onBlur}
                onCheckedChange={(checked: boolean) => {
                  handleDeleteInsight(checked, severity);
                  field.onChange(checked);
                }}
              />
            );
          }}
        />
      </td>
    </Fragment>
  );
}
