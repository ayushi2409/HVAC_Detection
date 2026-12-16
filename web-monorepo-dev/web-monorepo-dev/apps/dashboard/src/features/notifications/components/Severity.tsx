"use client";

import { Checkbox } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import clsx from "classnames";
import { Controller, useFormContext } from "react-hook-form";

import useAuthenticationContext from "../../../core/contexts/Authentication/useAuthenticationContext";
import { useFeedbackMessagesContext } from "../../../core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { preferencesKeys } from "../../../core/factories/queryKeys.factory";
import { useFeatureFlag } from "../../../core/hooks/useFeatureFlag";
import PreferencesUsersService from "../../../core/services/preferences.service";
import {
  NOTIFICATION_SEVERITIES,
  UserPreferencesFormValues,
} from "../validations/userPreferenceValidationsForm";

export function Severity() {
  const { getValues, setValue } = useFormContext();
  const isActiveInsightsEnabled = useFeatureFlag(
    "active_insights_enablement",
    false,
  );

  const insights: UserPreferencesFormValues["insights"] = getValues("insights");

  const { user } = useAuthenticationContext();
  const currentUserId = user.data?.id as number;
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const queryClient = useQueryClient();

  const deleteInsightsMutation = useMutation({
    mutationFn: (currentInsightId: string) =>
      PreferencesUsersService.deleteUserInsightPreference(
        currentUserId,
        currentInsightId,
      ),
    mutationKey: ["deleteInsight"],
    onError: () => {
      setFeedbackMessagesState({
        message: "Unable to delete insights. Please try again later.",
        open: true,
        variant: "error",
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        message: "Insights deleted successfully.",
        open: true,
        variant: "success",
      });
      queryClient.invalidateQueries(preferencesKeys.detail(currentUserId));
    },
  });

  const handleChange = (severity: string, checked: boolean) => {
    insights?.forEach((insight, insightIndex) => {
      if (insight?.severity !== severity) {
        return;
      }

      setValue(`insights.${insightIndex}.enabled`, checked, {
        shouldDirty: true,
      });

      if (!checked && insight?.id) {
        deleteInsightsMutation.mutate(insight.id as string);
      }
    });
  };

  return (
    <section className="mb-4 rounded-lg bg-white p-4 shadow">
      <h2 className="text-brand m-0 mb-0 p-0 text-2xl font-normal">Severity</h2>
      <p className="mb-4 text-sm">What would you like to be notified about?</p>

      <table className="w-full overflow-hidden rounded-md border border-solid border-gray-100">
        <thead className="border-b border-gray-200 bg-purple-50">
          <tr>
            <th className="px-6 py-4 text-left">
              <p className="m-0 p-0 text-sm font-semibold uppercase tracking-wide text-gray-700">
                Notification Type
              </p>
            </th>
            <th className="px-6 py-4 text-center">
              <p className="m-0 p-0 text-sm font-semibold uppercase tracking-wide text-gray-700">
                Rule Based
              </p>
            </th>
            {isActiveInsightsEnabled ? (
              <th className="px-6 py-4 text-center">
                <p className="m-0 p-0 text-sm font-semibold uppercase tracking-wide text-gray-700">
                  Autonomous
                </p>
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {NOTIFICATION_SEVERITIES.map((severity) => {
            const className = clsx({
              "text-statusText-critical": severity === "Critical",
              "text-statusText-moderate": severity === "Moderate",
              "text-statusText-general": severity === "General",
            });

            return (
              <tr
                key={severity}
                className="border-b border-solid border-[#E0E0E0] transition-colors duration-150 ease-in-out hover:bg-gray-50"
              >
                <td className={`${className} py-3 pl-3 text-base`}>
                  {severity}
                </td>
                <td className="py-3">
                  <div className="flex items-center justify-center">
                    <Controller
                      name={`activeSeverity${severity}`}
                      render={({ field }) => (
                        <Checkbox
                          ref={field.ref}
                          aria-label={`${severity} rule based notifications`}
                          checked={Boolean(field.value)}
                          name={field.name}
                          onBlur={field.onBlur}
                          onCheckedChange={(checked: boolean) => {
                            handleChange(severity, checked);
                            field.onChange(checked);
                          }}
                        />
                      )}
                    />
                  </div>
                </td>
                {isActiveInsightsEnabled ? (
                  <td className="py-3">
                    <div className="flex items-center justify-center">
                      <Controller<
                        UserPreferencesFormValues,
                        "autonomousSeverities"
                      >
                        name="autonomousSeverities"
                        render={({ field }) => (
                          <Checkbox
                            ref={field.ref}
                            aria-label={`${severity} autonomous notifications`}
                            checked={field.value.includes(severity)}
                            name={field.name}
                            onBlur={field.onBlur}
                            onCheckedChange={(checked: boolean) => {
                              field.onChange(
                                checked
                                  ? [...field.value, severity]
                                  : field.value.filter(
                                      (selected) => selected !== severity,
                                    ),
                              );
                            }}
                          />
                        )}
                      />
                    </div>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
