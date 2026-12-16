import { User } from "@nclarityai/contracts";

import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";

/** The rows `PATCH /v3/users/:userId/profile` accepts. Email is not one. */
export type UpdateProfilePayload = {
  fullName?: string;
  phoneNumber?: string;
};

/**
 * What the account holds once enrollment is finished. `enrolled` is not the
 * same as "a factor exists": the identity provider creates the factor before
 * the first code is checked, so a factor on its own can be an enrollment the
 * customer walked away from.
 */
export type MfaFactorsResult = {
  enrolled: boolean;
  enrolledAt: string | null;
  factors: { factorId: string; type: string; createdAt: string }[];
};

/** Returned once, when enrollment starts. The secrets never come back. */
export type MfaEnrollmentStart = {
  factorId: string;
  challengeId: string;
  qrCode: string;
  secret: string;
  uri: string;
};

/** Profile calls for the `/profile` route. */
export class ProfileService {
  /**
   * Update the signed-in customer's own profile.
   *
   * No `password` field. The backend refuses to write one once the identity
   * provider owns credentials (409 `password_managed_by_identity_provider`),
   * so leaving it off the type keeps a caller from trying.
   */
  static async updateProfile(
    userId: number,
    payload: UpdateProfilePayload,
  ): Promise<User> {
    const response = await WebHttpClient.client
      .patch(`v3/users/${userId}/profile`, { json: payload })
      .json<ApiResponse<User>>();

    return response.data;
  }

  /**
   * Send the customer a password reset link.
   *
   * This is the flow the backend points at when it refuses a password write,
   * and the same endpoint `/forgot-password` calls. It is public by design, so
   * it goes through `publicClient` rather than `client`.
   */
  static async requestPasswordReset(email: string): Promise<void> {
    await WebHttpClient.publicClient
      .post("v3/authentication/dashboard/recovery", { json: { email } })
      .json<ApiResponse<{ recoveryRequested: true }>>();
  }
}

/**
 * Second-factor calls for the `/profile` route (hub-006 FR-002 / US1
 * scenario 2). Every call goes through `client`, which attaches the bearer
 * token; `publicClient` would send these unauthenticated and the backend would
 * refuse them.
 *
 * No call takes a user id. The backend reads it from the session, so these
 * endpoints can only ever act on the signed-in customer.
 */
export default class MfaEnrollmentService {
  static async getFactors(): Promise<MfaFactorsResult> {
    const response = await WebHttpClient.client
      .get("v3/authentication/dashboard/mfa/factors")
      .json<ApiResponse<MfaFactorsResult>>();

    return response.data;
  }

  static async startEnrollment(): Promise<MfaEnrollmentStart> {
    const response = await WebHttpClient.client
      .post("v3/authentication/dashboard/mfa/enroll", { json: {} })
      .json<ApiResponse<MfaEnrollmentStart>>();

    return response.data;
  }

  static async completeEnrollment(values: {
    challengeId: string;
    code: string;
  }): Promise<MfaFactorsResult> {
    const response = await WebHttpClient.client
      .post("v3/authentication/dashboard/mfa/enroll/verify", {
        json: { challengeId: values.challengeId, code: values.code },
      })
      .json<ApiResponse<MfaFactorsResult>>();

    return response.data;
  }

  /**
   * Discard a factor the customer started adding and did not confirm. Leaving
   * it in place would have the provider ask for a code at the next sign-in
   * that the customer never paired an authenticator to produce.
   */
  static async cancelEnrollment(values: { factorId: string }): Promise<void> {
    await WebHttpClient.client.post(
      "v3/authentication/dashboard/mfa/enroll/cancel",
      { json: { factorId: values.factorId } },
    );
  }

  static async disable(values: {
    factorId: string;
    code: string;
  }): Promise<MfaFactorsResult> {
    const response = await WebHttpClient.client
      .delete(`v3/authentication/dashboard/mfa/factors/${values.factorId}`, {
        json: { code: values.code },
      })
      .json<ApiResponse<MfaFactorsResult>>();

    return response.data;
  }
}
