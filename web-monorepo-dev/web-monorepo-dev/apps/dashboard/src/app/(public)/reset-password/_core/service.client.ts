import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";

type ResetCompletionResponse = ApiResponse<{ passwordReset: true }>;

/**
 * Client-side auth call for the `/reset-password` route — completes a WorkOS
 * password reset with the single-use token from the recovery email. Public
 * (unauthenticated): the token is the authorization. nClarity never reads or
 * writes a stored password; WorkOS owns the credential (FR-005). Mirrors the
 * canonical contract in backend `apps/api/src/types/auth-contracts.ts`.
 *
 * The credential rides in `resetToken`, NOT `token`: the API's auth middleware
 * treats any `token` in the request body as a session JWT and would reject
 * this call with a 401 before it reaches the route.
 */
export default class ResetPasswordService {
  static async completeReset(payload: {
    resetToken: string;
    newPassword: string;
  }) {
    const response = await WebHttpClient.publicClient
      .post("v3/authentication/dashboard/recovery/complete", {
        json: payload,
      })
      .json<ResetCompletionResponse>();

    return response;
  }
}
