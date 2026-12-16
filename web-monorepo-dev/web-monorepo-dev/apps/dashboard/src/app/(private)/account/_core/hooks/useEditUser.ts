import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { useFeedbackMessagesContext } from "../../../../../core/contexts/FeedbackMessages/useFeedbackMessageContext";
import UsersService, {
  GetAllUsersResponseData,
} from "../../../../../core/services/users.service";
import { UserEditFormValues, userEditValidationSchema } from "../types";

export function useEditUserHook(
  values: GetAllUsersResponseData,
  onSuccessCallback: () => void,
) {
  const [isDialogOpen, setIsDialogOpen] = useState(Boolean(values));
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const initialValues: UserEditFormValues = {
    fullName: values.displayName,
    email: values.email,
    role: values.role,
    regions: values.regions.map((region) => region.id),
    id: values.id,
  };

  const editUserMutation = useMutation({
    mutationFn: UsersService.editUser,
    mutationKey: ["editUser"],
    onMutate: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Updating user...",
        variant: "info",
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        open: true,
        message: "User updated successfully",
        variant: "info",
      });
      setIsDialogOpen(false);
      onSuccessCallback();
    },
    onError: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Unable to edit user, please try again",
        variant: "error",
      });
    },
    retry: false,
  });

  const form = useForm<UserEditFormValues>({
    resolver: zodResolver(userEditValidationSchema),
    defaultValues: initialValues,
  });

  const onSubmit = form.handleSubmit((formValues: UserEditFormValues) => {
    editUserMutation.mutate({ ...formValues, id: values.id });
  });

  return {
    isDialogOpen,
    setDialogStatus: setIsDialogOpen,
    form,
    isLoading: editUserMutation.isLoading,
    onSubmit,
  };
}
