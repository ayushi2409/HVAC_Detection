"use client";

import { Suspense } from "react";

import { useOidcCallback } from "./hook";

function OidcCallbackContent() {
  useOidcCallback();

  return (
    <div className="my-12 w-full px-6 text-center sm:max-w-md">
      <h2 className="p-2">Completing sign-in…</h2>
      <p className="p-2">
        Hang tight while we finish signing you in with Google.
      </p>
    </div>
  );
}

export default function OidcCallbackPage() {
  return (
    <Suspense fallback={null}>
      <OidcCallbackContent />
    </Suspense>
  );
}
