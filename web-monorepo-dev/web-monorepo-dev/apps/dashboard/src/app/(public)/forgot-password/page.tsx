import { LogoIcon as MainLogo, UiLink } from "@nclarity/ui";
import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import PasswordRecoveryForm from "@/app/(public)/forgot-password/_core/components/PasswordRecoveryForm";
import { SsrAuthService } from "@/core/services/auth.ssr";

export const metadata: Metadata = {
  title: "Forgot Password - nClarity Dashboard",
};

// SSR-first: an already-authenticated visitor has no need for recovery — send
// them to the app. `/forgot-password` is excluded from the auth middleware, so
// this redirect is the only guard for that case. The static chrome (logo,
// heading, copy, links) renders on the server; only the form is a client island.
export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: { reason?: string };
}) {
  if (await SsrAuthService.isAuthenticated()) {
    redirect("/equipment");
  }

  // Set when the login page sends the user here because their account
  // requires a reset before it can sign in again.
  const resetRequired = searchParams.reason === "password_reset_required";

  return (
    <div className="rounded-md bg-white p-12 shadow-sm">
      <div className="my-2 flex items-center justify-center">
        <MainLogo
          className="fill-brand h-14 w-52"
          transform="scale(2) translate(60, 0)"
        />
      </div>
      <h1 className="py-4 text-center text-xl">
        {resetRequired ? "Reset Your Password" : "Forgot Password"}
      </h1>

      {resetRequired ? (
        <p
          className="mb-8 mt-4 rounded-md bg-amber-50 px-4 py-3 text-center text-sm text-amber-900"
          role="status"
        >
          For security reasons, you must reset your password before you sign in
          again. Enter your email address. We will send you a link to set a new
          password.
        </p>
      ) : (
        <p className="mb-8 mt-4 px-2 text-center text-sm text-gray-800">
          Enter your email address and we will send you a link to reset your
          password.
        </p>
      )}

      {/* The form reads `?email` to prefill, and useSearchParams must sit
          behind a boundary or the whole page opts out of static rendering. */}
      <Suspense>
        <PasswordRecoveryForm />
      </Suspense>

      <div className="mt-4 grid place-items-center">
        <UiLink component={Link} href="/login">
          Login
        </UiLink>
      </div>
    </div>
  );
}
