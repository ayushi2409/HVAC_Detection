import { HttpClient } from "./SsrService";
import { GetMeResponse } from "./auth.service";

export class SsrAuthService extends HttpClient {
  static async getMe(token: string) {
    const response = await this.client
      .get("v3/authentication/dashboard/get-me", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
      .json<GetMeResponse>();

    return response;
  }

  /**
   * Server-side session check for public auth pages. Reads the session cookie
   * and validates it against the backend. Returns `false` (never throws) on a
   * missing, malformed, or rejected token — a corrupt cookie must degrade to
   * "show the login form", not 500 the page.
   */
  static async isAuthenticated(): Promise<boolean> {
    try {
      const token = HttpClient.getToken();

      if (!token?.accessToken) {
        return false;
      }

      await this.getMe(token.accessToken);

      return true;
    } catch {
      return false;
    }
  }
}
