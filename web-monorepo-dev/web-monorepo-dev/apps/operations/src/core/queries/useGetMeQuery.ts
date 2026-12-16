import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";

import AuthService, { GetMeResponse } from "../services/auth.client";

export const GET_ME_QUERY_KEY = ["get-me"] as const;

export function useGetMeQuery(
  options?: UseQueryOptions<
    GetMeResponse,
    AxiosError,
    GetMeResponse,
    typeof GET_ME_QUERY_KEY
  >,
) {
  return useQuery({
    ...options,
    queryKey: GET_ME_QUERY_KEY,
    queryFn: AuthService.getMe,
  });
}
