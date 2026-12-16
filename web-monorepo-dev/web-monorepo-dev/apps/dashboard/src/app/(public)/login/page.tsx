import { LogoIcon as MainLogo } from "@nclarity/ui";
import { Metadata } from "next";
import { redirect } from "next/navigation";

import LoginForm from "@/app/(public)/login/_core/components/LoginForm";
import { SsrAuthService } from "@/core/services/auth.ssr";
import { isSafeRedirectPath } from "@/utils/redirect";

export const metadata: Metadata = {
  title: "Login - nClarity Dashboard",
};

// SSR-first: resolve the session on the server so an already-authenticated
// visitor never sees the login form. `/login` is excluded from the auth
// middleware, so this redirect is the only guard for that case. `redirect()`
// is deliberately outside the auth check — it throws a control-flow signal
// that must not be swallowed. The card + logo render on the server; only the
// interactive form (and its in-memory MFA step) is a client island.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: { supportSession?: string; redirectTo?: string };
}) {
  const redirectTo = isSafeRedirectPath(searchParams.redirectTo)
    ? searchParams.redirectTo
    : "/equipment";

  if (await SsrAuthService.isAuthenticated()) {
    redirect(redirectTo);
  }

  return (
    <div className="w-full rounded-md bg-white p-12 shadow-sm">
      <div className="my-4 flex items-center justify-center">
        <MainLogo
          className="fill-brand h-14 w-52"
          transform="scale(2) translate(60, 0)"
        />
      </div>
      {searchParams.supportSession ? (
        <p className="m-0 mb-4 rounded-md bg-yellow-50 p-3 text-sm text-yellow-800">
          That support session link could not be opened — it was already used,
          expired, or the session has ended. Start a new session from
          Operations.
        </p>
      ) : null}
      <LoginForm redirectTo={redirectTo} />
    </div>
  );
}
