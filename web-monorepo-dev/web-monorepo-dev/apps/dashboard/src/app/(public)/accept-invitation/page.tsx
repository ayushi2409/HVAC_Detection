import { LogoIcon as MainLogo } from "@nclarity/ui";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import AcceptInvitationForm from "@/app/(public)/accept-invitation/_core/components/AcceptInvitationForm";
import { SsrAuthService } from "@/core/services/auth.ssr";

export const metadata: Metadata = {
  title: "Set up your account - nClarity Dashboard",
};

export default async function AcceptInvitationPage() {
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
      <h1 className="py-4 text-center text-xl">Welcome to nClarity</h1>

      <Suspense>
        <AcceptInvitationForm />
      </Suspense>
    </div>
  );
}
