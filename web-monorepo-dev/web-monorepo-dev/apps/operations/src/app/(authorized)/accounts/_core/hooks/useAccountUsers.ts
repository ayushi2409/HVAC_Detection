import { UserRole } from "@nclarityai/contracts";
import { useQuery } from "@tanstack/react-query";

import AccountsService from "../service";

export function useAccountUsersQuery(accountId: number, role?: UserRole) {
  return useQuery({
    queryKey: ["corporate", accountId, "users", role ?? "all"],
    queryFn: async () => {
      const response = await AccountsService.getAccountUsers(accountId, role);

      return response.data ?? [];
    },
    retry: 1,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });
}
