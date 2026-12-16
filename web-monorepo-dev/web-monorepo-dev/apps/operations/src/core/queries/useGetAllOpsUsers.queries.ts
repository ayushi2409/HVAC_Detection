import { useQuery } from "@tanstack/react-query";

import { usersKeys } from "../factories/queryKeys.factory";
import OpsUsersService from "../services/opsUsers.service";

type UseGetAllOpsUsersQueryOptions = {
  enabled: boolean;
};
export default function useGetAllUsersQuery(
  options: UseGetAllOpsUsersQueryOptions = { enabled: true },
) {
  const queryKey = usersKeys.list;
  const usersQuery = useQuery(
    queryKey,
    () => OpsUsersService.getAllOpsUsers(),
    {
      enabled: options.enabled,
    },
  );

  return usersQuery;
}
