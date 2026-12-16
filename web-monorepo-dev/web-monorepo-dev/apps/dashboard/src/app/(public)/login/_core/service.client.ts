import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";

export type LoginTokens = {
  accessToken: string;
  refreshToken: string;
};

/**
 * Returned when WorkOS requires a second factor before minting a session.
 * `challengeId` is a short-lived, single-use credential — it is held in
 * component memory only and never persisted (cookie/localStorage/URL).
 */
export type MfaChallengeData = {
  mfaRequired: true;
  challengeId: string;
};

/**
 * Dashboard login is WorkOS-backed (hub-006 / DEV-2120): the backend
 * authenticates against the WorkOS User Management API and either mints the
 * nClarity session pair directly, or asks for a second factor. Mirrors the
 * canonical contract in backend `apps/api/src/types/auth-contracts.ts`.
 */
export type DashboardLoginResult = LoginTokens | MfaChallengeData;

export function isMfaChallenge(
  result: DashboardLoginResult,
): result is MfaChallengeData {
  return (result as MfaChallengeData).mfaRequired === true;
}

type LoginResponse = ApiResponse<DashboardLoginResult>;

type MfaResponse = ApiResponse<LoginTokens>;

/**
 * Client-side auth calls for the `/login` route. Public (unauthenticated)
 * calls only — the session pair they produce is persisted by the caller.
 */
export default class LoginService {
  static async authenticateUser(values: {
    password: string;
    username: string;
  }) {
    const response = await WebHttpClient.publicClient
      .post("v3/authentication/dashboard/login", {
        json: {
          password: values.password,
          username: values.username,
        },
      })
      .json<LoginResponse>();

    return response;
  }

  /**
   * Completes a WorkOS second-factor challenge. `challengeId` comes from the
   * `mfaRequired` login response and is passed straight through — never stored.
   * On success the backend mints the same nClarity session pair as a direct
   * login, so the caller persists it exactly as it would a password login.
   */
  static async verifyMfa(values: { challengeId: string; code: string }) {
    const response = await WebHttpClient.publicClient
      .post("v3/authentication/dashboard/mfa", {
        json: {
          challengeId: values.challengeId,
          code: values.code,
        },
      })
      .json<MfaResponse>();

    return response;
  }
}
