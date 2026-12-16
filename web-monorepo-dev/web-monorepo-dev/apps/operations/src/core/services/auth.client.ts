/* eslint-disable camelcase */
import { AxiosResponse } from "axios";

import { privateAxios, publicAxios } from "../../config/axios.config";
import { ApiResponse, OpsUserAttributes } from "../types";

export type LoginResponseData = {
  accessToken: string;
  refreshToken: string;
};

type LoginResponse = ApiResponse<LoginResponseData>;

export type GetMeResponseData = OpsUserAttributes;

export type GetMeResponse = ApiResponse<GetMeResponseData>;

export type OidcStartResponseData = {
  authorizationUrl: string;
};

type OidcStartResponse = ApiResponse<OidcStartResponseData>;

export default class AuthService {
  /**
   * Begins the staff Google OIDC flow (hub-006 US3). The returned consent
   * URL already carries the CSRF `state` and PKCE challenge — the client
   * holds nothing between start and callback, it just navigates the browser.
   */
  static async startStaffOidcSignIn() {
    const response = await publicAxios.get<
      OidcStartResponse,
      AxiosResponse<OidcStartResponse>
    >("/v3/authentication/operations/oidc/start");

    return response.data;
  }

  /**
   * Completes the OIDC exchange with the `code` + `state` Google appended to
   * the redirect. The minted session pair follows the same contract as the
   * legacy login — downstream code doesn't care how it was minted.
   */
  static async completeStaffOidcSignIn(params: {
    code: string;
    state: string;
  }) {
    const response = await publicAxios.get<
      LoginResponse,
      AxiosResponse<LoginResponse>
    >("/v3/authentication/operations/oidc/callback", { params });

    return response.data;
  }

  static async getMe(): Promise<GetMeResponse> {
    const response = await privateAxios.get<
      GetMeResponse,
      AxiosResponse<GetMeResponse>
    >("/v3/authentication/operations/get-me");

    return response.data;
  }

  static async refreshToken(refreshTokenPayload: string) {
    const response = await publicAxios.post<
      LoginResponse,
      AxiosResponse<LoginResponse>
    >("/v3/authentication/operations/token", {
      refreshToken: refreshTokenPayload,
    });

    return response.data;
  }
}
