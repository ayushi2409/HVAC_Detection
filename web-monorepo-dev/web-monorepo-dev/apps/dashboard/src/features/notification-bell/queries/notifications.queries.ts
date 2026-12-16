import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";

import { notificationsKeys } from "../../../core/factories/queryKeys.factory";
import {
  NotificationsService,
  UserNotificationsResponse,
} from "../services/notifications.service";

export function getUserNotificationsQueryDefinition() {
  const queryKey = notificationsKeys.list;

  return {
    queryKey,
    queryFn: () => {
      return NotificationsService.getNotifications();
    },
  };
}

export function useGetUserNotificationsQuery(
  options?: UseQueryOptions<
    UserNotificationsResponse,
    AxiosError,
    UserNotificationsResponse
  >,
) {
  const queryDefinition = getUserNotificationsQueryDefinition();

  const query = useQuery<
    UserNotificationsResponse,
    AxiosError,
    UserNotificationsResponse
  >({
    ...options,
    ...queryDefinition,
    refetchInterval: 30000,
  });

  const response = query.data?.data;

  return {
    ...query,
    data: response,
  };
}
