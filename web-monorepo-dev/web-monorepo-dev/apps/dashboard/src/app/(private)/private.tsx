"use client";

import logRocket from "logrocket";
import { usePathname } from "next/navigation";
import { usePostHog } from "posthog-js/react";
import { Fragment, useEffect, useTransition } from "react";

import { setUserCookie } from "@/app/(private)/_core/actions/setUserCookie";
import { AiInsightDetail } from "@/app/(private)/_core/insights/aiInsightDetail";
import { InsightDetail } from "@/app/(private)/_core/insights/insightDetail";
import { AuthenticationContextProvider } from "@/core/contexts/Authentication/Authentication.context";
import canViewItem, { resolvePageId } from "@/core/permissions/permissions";
import { GetMeResponseData } from "@/core/services/auth.service";
import { appInsights } from "@/tooling/AppInsights";

export function PrivateLayoutContent(props: {
  children: React.ReactNode;
  user: GetMeResponseData;
}) {
  const { children, user } = props;
  const pathname = usePathname();
  const posthog = usePostHog();
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (!posthog) return;

    posthog.setPersonPropertiesForFlags({
      email: user.email,
      accountId: user.accountId,
      role: user.role,
      userId: user.id,
    });

    posthog.identify(`${user.id}`, {
      email: user.email,
      accountId: user.accountId,
      role: user.role,
      userId: user.id,
    });

    appInsights.setAuthenticatedUserContext(
      `${user.id}`,
      `${user.accountId}`,
      true,
    );

    logRocket.identify(`${user.id}`, {
      name: user.displayName,
      email: user.email,
    });

    startTransition(async () => {
      await setUserCookie(user.id);
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.email, user.accountId, user.role, user.id]);

  const shouldRenderView = canViewItem(
    user.role ?? "Dispatcher",
    resolvePageId(pathname),
  );

  return (
    <AuthenticationContextProvider user={user}>
      {shouldRenderView ? (
        <Fragment>
          <InsightDetail />
          <AiInsightDetail />
          {children}
        </Fragment>
      ) : (
        <p className="mt-20 text-center">
          You don&apos;t have permission to view this page.
        </p>
      )}
    </AuthenticationContextProvider>
  );
}
