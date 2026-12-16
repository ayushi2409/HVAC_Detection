import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";

type RecoveryResponse = ApiResponse<{ recoveryRequested: true }>;

/**
 * Client-side auth calls for the `/forgot-password` route.
 */
export default class RecoveryService {
  /**
   * Requests a WorkOS-driven password recovery email. The backend always
   * responds `{ recoveryRequested: true }` regardless of whether the account
   * exists, so this must never be used to infer account existence (FR-005).
   */
  static async requestRecovery(email: string) {
    const response = await WebHttpClient.publicClient
      .post("v3/authentication/dashboard/recovery", {
        json: { email },
      })
      .json<RecoveryResponse>();

    return response;
  }
}
