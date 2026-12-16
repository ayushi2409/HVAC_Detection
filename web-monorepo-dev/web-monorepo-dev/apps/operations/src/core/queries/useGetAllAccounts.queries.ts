import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import AccountsService, {
  AccountsArray,
} from "@/app/(authorized)/accounts/_core/service";

export function useGetAllCorporationsQuery(
  enabled = true,
  options?: UseQueryOptions<AccountsArray>,
) {
  const queryResult = useQuery<AccountsArray>({
    ...options,
    queryKey: ["corporate", "list"],
    queryFn: () => AccountsService.getAllAccounts(),
    enabled,
  });

  return queryResult;
}
