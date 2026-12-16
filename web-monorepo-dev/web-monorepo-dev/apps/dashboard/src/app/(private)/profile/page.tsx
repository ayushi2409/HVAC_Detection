import { Metadata } from "next";
import React from "react";

import { ManageProfileSection } from "./_core/components/ManageProfileSection";
import { MfaSection } from "./_core/components/MfaSection";

export const metadata: Metadata = {
  title: "Profile - nClarity",
  description: "Manage your profile and sign-in security.",
};

export default function MyProfilePage() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="text-xl font-semibold text-gray-900">Profile</h1>

      <div className="mt-6 flex flex-col gap-6">
        <ManageProfileSection />
        <MfaSection />
      </div>
    </div>
  );
}
