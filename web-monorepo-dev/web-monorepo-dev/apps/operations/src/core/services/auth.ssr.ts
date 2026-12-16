import { SsrHttpClient } from "./SsrService";
import { GetMeResponse } from "./auth.client";

export class SsrAuthService extends SsrHttpClient {
  static async getMe(token: string) {
    const response = await this.client
      .get("v3/authentication/operations/get-me", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
      .json<GetMeResponse>();

    return response;
  }
}
