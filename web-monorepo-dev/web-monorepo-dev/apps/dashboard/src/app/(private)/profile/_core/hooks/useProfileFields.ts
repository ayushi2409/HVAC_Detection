import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { deleteFormatNumber } from "@/features/customer-list/helpers";
import { ProfileService, UpdateProfilePayload } from "../service.client";

/** The rows a customer can change. Email and role are not among them. */
export type EditableField = "fullName" | "phoneNumber";

const fieldSchema = z.object({
  fullName: z.string().trim().min(1, "Please enter a valid name").optional(),
  phoneNumber: z
    .string()
    .trim()
    .optional()
    .transform((value) => value?.replace(/\D/g, "").slice(0, 10) || undefined),
});

/**
 * Edit one row at a time, and send the password reset the profile endpoint
 * will not do itself.
 *
 * Only the row being edited is submitted. The old page sent the whole form on
 * every save, which meant a name change also re-sent the phone number and, if
 * the box was ticked, a password the backend now refuses outright.
 */
export default function useProfileFields() {
  const { user, setState } = useAuthenticationContext();
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const queryClient = useQueryClient();
  const [editingField, setEditingField] = useState<EditableField | null>(null);

  const form = useForm({
    defaultValues: { fullName: "", phoneNumber: "" },
    resolver: zodResolver(fieldSchema),
  });

  const { mutate: saveField, ...saveMutation } = useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      ProfileService.updateProfile(user.data?.id as number, payload),
    mutationKey: ["updateProfileField"],
    onSuccess: (data) => {
      setEditingField(null);
      setState((prevState) => ({
        ...prevState,
        data: {
          ...prevState.data!,
          displayName: data.displayName,
          phoneNumber: data.phoneNumber || "",
        },
      }));
      queryClient.invalidateQueries(["getMeQuery"]);
      setFeedbackMessagesState({
        open: true,
        message: "Profile updated",
        variant: "success",
      });
    },
    onError: () =>
      setFeedbackMessagesState({
        open: true,
        message: "Unable to update your profile, please try again",
        variant: "error",
      }),
    retry: false,
  });

  const { mutate: sendPasswordReset, ...passwordResetMutation } = useMutation({
    mutationFn: () =>
      ProfileService.requestPasswordReset(user.data?.email as string),
    mutationKey: ["profilePasswordReset"],
    onSuccess: () =>
      setFeedbackMessagesState({
        open: true,
        message: "Check your email for a link to set a new password",
        variant: "success",
      }),
    onError: () =>
      setFeedbackMessagesState({
        open: true,
        message: "Unable to send the reset email, please try again",
        variant: "error",
      }),
    retry: false,
  });

  const startEditing = useCallback(
    (field: EditableField) => {
      form.reset({
        fullName: user.data?.displayName ?? "",
        phoneNumber: user.data?.phoneNumber ?? "",
      });
      setEditingField(field);
    },
    [form, user.data?.displayName, user.data?.phoneNumber],
  );

  const cancelEditing = useCallback(() => setEditingField(null), []);

  const onSubmitField = form.handleSubmit((values) => {
    if (!editingField) return;

    saveField(
      editingField === "fullName"
        ? { fullName: values.fullName }
        : { phoneNumber: values.phoneNumber },
    );
  });

  return {
    user: user.data,
    form,
    editingField,
    startEditing,
    cancelEditing,
    onSubmitField,
    isSaving: saveMutation.isLoading,
    onSendPasswordReset: () => sendPasswordReset(),
    isSendingPasswordReset: passwordResetMutation.isLoading,
    formatPhoneInput: deleteFormatNumber,
  };
}
