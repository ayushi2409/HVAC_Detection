import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";

export type SupportSessionClaims = {
  sessionId: string;
  reason: string;
  actingStafferEmail: string;
  /** Epoch seconds. The composite token's own expiry. */
  expiresAt: number;
  actingAsName: string;
};

export type ExchangeHandoffResult = {
  accessToken: string;
  expiresInSeconds: number;
  actingStafferEmail: string;
  reason: string;
};

export class SupportSessionService {
  // The handoff code is the credential. There is no bearer token yet.
  static async exchangeHandoffCode(code: string) {
    const response = await WebHttpClient.publicClient
      .post("v3/authentication/dashboard/support-session/exchange", {
        json: { code },
      })
      .json<ApiResponse<ExchangeHandoffResult>>();

    return response.data;
  }

  static async endSession(sessionId: string) {
    await WebHttpClient.client
      .delete(`v3/delegated-sessions/${sessionId}`)
      .json<ApiResponse<unknown>>();
  }
}

/**
 * Reads the delegation claims from the session token, for display only. The
 * backend enforces the session on every request. A tampered payload changes
 * only what this browser shows itself.
 */
export function readSupportSessionClaims(
  accessToken: string | undefined,
): SupportSessionClaims | null {
  if (!accessToken) {
    return null;
  }

  try {
    const [, payload] = accessToken.split(".");
    const claims = JSON.parse(atob(payload)) as {
      user?: { displayname?: string; username?: string };
      act?: { sub?: string };
      delegation?: { session_id?: string; reason?: string };
      exp?: number;
    };

    if (!claims.delegation?.session_id || !claims.act?.sub) {
      return null;
    }

    return {
      sessionId: claims.delegation.session_id,
      reason: claims.delegation.reason ?? "",
      actingStafferEmail: claims.act.sub,
      expiresAt: claims.exp ?? 0,
      actingAsName:
        claims.user?.displayname ?? claims.user?.username ?? "this account",
    };
  } catch {
    return null;
  }
}
