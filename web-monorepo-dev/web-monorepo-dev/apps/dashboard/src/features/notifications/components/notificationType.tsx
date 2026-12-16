"use client";

import { SwitchField } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Controller, useFormContext } from "react-hook-form";

import useAuthenticationContext from "../../../core/contexts/Authentication/useAuthenticationContext";
import { useFeedbackMessagesContext } from "../../../core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { useGetUserPreferencesQuery } from "../../../core/queries/preferences.queries";
import PreferencesUsersService, {
  CreateUserPreferencesResponseData,
} from "../../../core/services/preferences.service";
import {
  UserPreferencesCreationPayloadSchema,
  UserPreferencesFormValues,
} from "../validations/userPreferenceValidationsForm";

export function NotificationType() {
  const { user } = useAuthenticationContext();
  const userId = user.data?.id as number;
  const userPreferencesQuery = useGetUserPreferencesQuery(userId);
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const { setValue } = useFormContext<UserPreferencesFormValues>();

  const userPreferencesUpsertMutation = useMutation<
    CreateUserPreferencesResponseData,
    AxiosError,
    Pick<UserPreferencesCreationPayloadSchema, "emailNotify">
  >({
    mutationFn: (values) =>
      PreferencesUsersService.upsertUserPreferences(userId, values),
    mutationKey: ["updateUserPreferences"],
    onError: () => {
      setFeedbackMessagesState({
        message: "Unable to update user preferences, please try again",
        open: true,
        variant: "error",
      });
      setValue("emailNotify", userPreferencesQuery.data?.data.emailNotify);
    },
  });

  return (
    <div className="w-full rounded-lg bg-white p-4 shadow">
      <h2 className="text-brand m-0 p-0 text-2xl font-normal">
        Notification Type
      </h2>
      <p className="mb-4 mt-0 text-sm">How would you like to be notified?</p>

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
                Active
              </p>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className="transition-colors duration-150 ease-in-out hover:bg-gray-50">
            <td className="px-6 py-1">
              <p className="m-0 mb-1 p-0 text-lg font-normal text-gray-900">
                Email
              </p>
            </td>
            <td className="flex items-center justify-center px-6 py-1 text-center">
              <Controller
                name="emailNotify"
                render={({ field }) => (
                  <SwitchField
                    ref={field.ref}
                    className="m-2"
                    checked={field.value}
                    name={field.name}
                    onBlur={field.onBlur}
                    onCheckedChange={(checked: boolean) => {
                      field.onChange(checked);
                      userPreferencesUpsertMutation.mutate({
                        emailNotify: checked,
                      });
                    }}
                  />
                )}
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
