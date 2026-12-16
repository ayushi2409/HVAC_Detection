import { Hydrate, dehydrate } from "@tanstack/react-query";

import { OpsUsersList } from "@/app/(authorized)/users/_core/components/list";
import SsrOpsUsersService from "@/app/(authorized)/users/_core/service.ssr";
import getQueryClient from "@/app/getQueryClient";

export default async function OpsUsersPage() {
  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["ops-users", "list"],
    queryFn: () => SsrOpsUsersService.getAllOpsUsers(),
  });

  const dehydratedState = dehydrate(queryClient);

  return (
    <Hydrate state={dehydratedState}>
      <OpsUsersList />
    </Hydrate>
  );
}
