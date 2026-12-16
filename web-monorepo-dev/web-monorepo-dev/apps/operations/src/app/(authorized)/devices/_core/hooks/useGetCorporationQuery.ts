import { useQuery } from "@tanstack/react-query";

import AccountsService from "@/app/(authorized)/accounts/_core/service";

export function useGetCorporationQuery<TExpand extends { equipment?: boolean }>(
  corporationId?: string,
  expand?: TExpand,
) {
  const query = useQuery({
    queryKey: ["corporation", corporationId, expand],
    queryFn: () => AccountsService.getAccount<TExpand>(corporationId!, expand),
    enabled: !!corporationId,
  });

  return query;
}
