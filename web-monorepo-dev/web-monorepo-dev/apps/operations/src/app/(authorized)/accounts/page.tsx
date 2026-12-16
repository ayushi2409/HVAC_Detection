import { Hydrate, dehydrate } from "@tanstack/react-query";

import { AccountsList } from "@/app/(authorized)/accounts/_core/components/list";
import SsrAccountsService from "@/app/(authorized)/accounts/_core/service.ssr";
import getQueryClient from "@/app/getQueryClient";

export default async function AccountsPage() {
  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["corporate", "list"],
    queryFn: () => SsrAccountsService.getAllCorporations(),
  });

  const dehydratedState = dehydrate(queryClient);

  return (
    <Hydrate state={dehydratedState}>
      <AccountsList />
    </Hydrate>
  );
}
