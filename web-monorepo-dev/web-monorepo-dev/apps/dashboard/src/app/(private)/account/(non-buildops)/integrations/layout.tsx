import { Hydrate, dehydrate } from "@tanstack/react-query";
import { ReactNode } from "react";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { SsrIntegrationsService } from "@/app/(private)/account/_core/services.ssr";
import getQueryClient from "@/app/getQueryClient";
import { SsrAuthService } from "@/core/services/auth.ssr";

type IntegrationsLayoutProps = {
  children: ReactNode;
};

export default async function IntegrationsLayout({
  children,
}: IntegrationsLayoutProps) {
  const queryClient = getQueryClient();
  const token = SsrAuthService.getToken();
  const user = await SsrAuthService.getMe(token?.accessToken ?? "");

  const pelicanSites =
    await SsrIntegrationsService.getAllPelicanSitesForCurrentCorporate();
  const queryKey = integrationsKeys.pelicanSites(
    String(user?.data?.accountId ?? ""),
  );

  await queryClient.prefetchQuery({
    queryKey,
    queryFn: () => Promise.resolve(pelicanSites),
  });

  const dehydratedState = dehydrate(queryClient);

  return <Hydrate state={dehydratedState}>{children}</Hydrate>;
}
