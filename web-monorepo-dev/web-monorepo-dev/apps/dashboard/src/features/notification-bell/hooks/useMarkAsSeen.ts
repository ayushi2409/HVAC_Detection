import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useFeedbackMessagesContext } from "../../../core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { notificationsKeys } from "../../../core/factories/queryKeys.factory";
import {
  NotificationToUpdate,
  NotificationsService,
} from "../services/notifications.service";

export function useMarkAsSeen() {
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: NotificationToUpdate;
    }) =>
      NotificationsService.markNotificationAsRead({
        id,
        payload: values,
      }),
    mutationKey: ["markNotificationAsSeen"],
    onSuccess: () => {
      queryClient.invalidateQueries(notificationsKeys.list);
    },
    onError: () => {
      setFeedbackMessagesState({
        message: "Error marking notification as seen, please try again later.",
        open: true,
        variant: "error",
      });
    },
  });
}
