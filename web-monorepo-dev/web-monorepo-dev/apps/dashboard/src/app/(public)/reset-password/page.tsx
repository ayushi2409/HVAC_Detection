import { LogoIcon as MainLogo, UiLink } from "@nclarity/ui";
import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import ResetPasswordForm from "@/app/(public)/reset-password/_core/components/ResetPasswordForm";
import { SsrAuthService } from "@/core/services/auth.ssr";

export const metadata: Metadata = {
  title: "Reset Password - nClarity Dashboard",
};

// SSR-first: the static chrome (logo, heading, copy, Login link) renders on the
// server; only the token-reading new-password form is a client island. An
// already-authenticated visitor has no need to reset — send them to the app.
// `/reset-password` is excluded from the auth middleware, so this redirect is
// the only guard for that case.
export default async function ResetPasswordPage() {
  if (await SsrAuthService.isAuthenticated()) {
    redirect("/equipment");
  }

  return (
    <div className="rounded-md bg-white p-12 shadow-sm">
      <div className="my-2 flex items-center justify-center">
        <MainLogo
          className="fill-brand h-14 w-52"
          transform="scale(2) translate(60, 0)"
        />
      </div>
      <h1 className="py-4 text-center text-xl">Reset Password</h1>
      <p className="mb-8 mt-4 px-2 text-center text-sm text-gray-800">
        Choose a new password for your account.
      </p>

      {/* Client island: reads the single-use token from `?token=` and submits
          the new password. Wrapped in Suspense for useSearchParams (Next.js). */}
      <Suspense>
        <ResetPasswordForm />
      </Suspense>

      <div className="mt-4 grid place-items-center">
        <UiLink component={Link} href="/login">
          Login
        </UiLink>
      </div>
    </div>
  );
}
