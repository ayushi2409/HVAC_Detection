import { Corporate, Region, User } from "@nclarityai/contracts";
import { AxiosResponse } from "axios";

import { privateAxios } from "../../config/axios";
import { ApiResponse } from "../types";

export type GetMeResponseData = User & {
  phoneNumber?: string;
  account: Corporate;
  regions: Region[];
};

export type GetMeResponse = ApiResponse<GetMeResponseData>;

/**
 * Cross-cutting auth calls shared across the app. Route-specific auth flows
 * (login, MFA, recovery, change-password) live colocated in their route's
 * `_core/service.client.ts`; only the session-identity call belongs here.
 */
export default class AuthService {
  static async getMe(): Promise<GetMeResponse> {
    const response = await privateAxios.get<
      GetMeResponse,
      AxiosResponse<GetMeResponse>
    >("v3/authentication/dashboard/get-me");

    return response.data;
  }
}
