import {
  UseInfiniteQueryOptions,
  useInfiniteQuery,
} from "@tanstack/react-query";
import { AxiosError } from "axios";

import { usersKeys } from "@/core/factories/queryKeys.factory";
import UsersService, {
  GetAllUsersResponse,
} from "@/core/services/users.service";

export function getUsersQueryKey() {
  return ["users", "list"];
}

export function getUsersPaginatedQueryDef(take: number, nextCursor?: string) {
  return {
    queryKey: usersKeys.paginate(take, nextCursor),
    queryFn: ({ pageParam }: { pageParam?: string }) =>
      UsersService.getAllUsersPaginated(take, pageParam || nextCursor),
  };
}
export function useGetAllUsersPaginated(
  take: number,
  nextCursor?: string,
  options?: UseInfiniteQueryOptions<
    GetAllUsersResponse,
    AxiosError,
    GetAllUsersResponse
  >,
) {
  return useInfiniteQuery<GetAllUsersResponse, AxiosError, GetAllUsersResponse>(
    {
      ...options,
      queryKey: usersKeys.paginate(take, nextCursor),
      queryFn: ({ pageParam }) =>
        UsersService.getAllUsersPaginated(take, pageParam),
      getNextPageParam: (lastPage) => {
        if (lastPage.pagination) {
          return lastPage.pagination.nextCursor;
        }
      },
      keepPreviousData: true,
      refetchOnWindowFocus: false,
    },
  );
}
