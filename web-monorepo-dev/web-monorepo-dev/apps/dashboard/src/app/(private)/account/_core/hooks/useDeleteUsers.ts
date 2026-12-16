import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import UsersService from "@/core/services/users.service";
import { ApiErrorResponse } from "@/core/types";

type useDeleteUserOptions = {
  onSuccess: () => void;
};

export function useDeleteUserHook(options: useDeleteUserOptions) {
  const [showConfirm, setShowConfirm] = useState(true);
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const userDeleteMutation = useMutation({
    mutationFn: UsersService.deleteUser,
    mutationKey: ["deleteUser"],
    onMutate: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Deleting user...",
        variant: "info",
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        open: true,
        variant: "success",
        message: "User deleted successfully",
      });
      options.onSuccess();
      setShowConfirm(false);
    },
    onError: async (error) => {
      let message = "Unable to delete user, please try again";

      if (error instanceof Error && "response" in error && error.response) {
        try {
          const response = error.response as Response;
          const errorParsed: ApiErrorResponse = await response.json();

          message = Array.isArray(errorParsed.message)
            ? errorParsed.message.join(", ")
            : errorParsed.message;
        } catch (jsonParseError) {
          console.error("Failed to parse error response", jsonParseError);
        }
      }

      setFeedbackMessagesState({
        open: true,
        message,
        variant: "error",
      });
    },
    retry: false,
  });

  return { ...userDeleteMutation, showConfirm, setShowConfirm };
}
