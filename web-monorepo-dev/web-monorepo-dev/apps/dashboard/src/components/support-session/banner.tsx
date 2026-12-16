"use client";

import { Button, toast } from "@nclarity/ui";
import { Banner } from "@nclarity/ui/banner/components";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

import {
  SupportSessionService,
  readSupportSessionClaims,
} from "@/core/services/supportSession.service";
import { getTokenCookie, removeTokenCookie } from "@/utils/cookie";

function formatRemaining(expiresAt: number) {
  const seconds = Math.max(0, expiresAt - Math.floor(Date.now() / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

/**
 * Stays visible for the whole delegated session, so the customer context is
 * never hidden. It renders beside the broadcast messages to span the window.
 */
export function SupportSessionBanner() {
  const [claims, setClaims] = useState<ReturnType<
    typeof readSupportSessionClaims
  > | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    setClaims(readSupportSessionClaims(getTokenCookie()?.accessToken));
  }, []);

  useEffect(() => {
    if (!claims) {
      return;
    }

    const timer = setInterval(() => setNow(Date.now()), 30_000);

    return () => clearInterval(timer);
  }, [claims]);

  const remaining = useMemo(
    () => (claims ? formatRemaining(claims.expiresAt) : ""),
    // `now` ticks the countdown. The claims never change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [claims, now],
  );

  const endSession = useMutation({
    mutationFn: SupportSessionService.endSession,
    mutationKey: ["support-session", "end"],
    // Only leave once the server confirms. A failed call that still logged
    // the staffer out would leave the session live and look ended.
    onSuccess: () => {
      removeTokenCookie();
      window.location.href = "/login";
    },
    onError: () => {
      toast.error("Could not end the support session. Try again.");
    },
    retry: false,
  });

  if (!claims) {
    return null;
  }

  return (
    <div className="sticky top-0 z-50 w-full">
      <Banner variant="warning" dismissible={false} role="status">
        <div className="flex w-full flex-row items-center justify-between gap-4">
          <div>
            <p className="m-0 text-base font-semibold">
              Support session — acting as {claims.actingAsName}
            </p>
            <p className="m-0 text-sm font-medium">
              nClarity support ({claims.actingStafferEmail})
              {claims.reason ? ` · ${claims.reason}` : ""} · ends in {remaining}
            </p>
          </div>
          <Button
            type="button"
            variant="outlined"
            disabled={endSession.isLoading}
            onClick={() => endSession.mutate(claims.sessionId)}
          >
            End session
          </Button>
        </div>
      </Banner>
    </div>
  );
}
