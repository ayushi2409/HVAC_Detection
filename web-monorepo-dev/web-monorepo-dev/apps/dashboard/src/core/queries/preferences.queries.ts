import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";

import { preferencesKeys } from "../factories/queryKeys.factory";
import PreferencesUsersService, {
  UserPreferencesResponse,
} from "../services/preferences.service";

export function getUserPreferencesQueryDefinition(userId: number) {
  const queryKey = preferencesKeys.detail(userId);

  return {
    queryKey,
    queryFn: () => PreferencesUsersService.getUserPreferences(userId),
  };
}

export function useGetUserPreferencesQuery(
  userId: number,
  options?: UseQueryOptions<
    UserPreferencesResponse,
    AxiosError,
    UserPreferencesResponse
  >,
) {
  const queryDefinition = getUserPreferencesQueryDefinition(userId);

  const query = useQuery<
    UserPreferencesResponse,
    AxiosError,
    UserPreferencesResponse
  >({
    ...options,
    ...queryDefinition,
  });

  return query;
}
