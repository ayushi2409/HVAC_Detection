import { ApiResponse } from "@nclarity/shared";
import { Corporate, User } from "@nclarityai/contracts";

import { SsrHttpClient } from "@/core/services/SsrService";

export type SsrAccount = Corporate & { users: User[] };

export default class SsrAccountsService {
  static async getAccount(id: string) {
    const searchParams = new URLSearchParams({ expand: "users" });
    const response = await SsrHttpClient.client
      .get(`v3/accounts/${id}`, { searchParams, cache: "no-store" })
      .json<ApiResponse<SsrAccount>>();

    return response.data;
  }

  static async getAllCorporations(paginate = false, page = 0, pageSize = 30) {
    const searchParams = new URLSearchParams();

    if (paginate) {
      searchParams.append("paginate", "1");
    }
    if (page) {
      searchParams.append("page", page.toString());
    }
    if (pageSize) {
      searchParams.append("pageSize", pageSize.toString());
    }

    const response = await SsrHttpClient.client
      .get("v3/accounts", {
        searchParams,
      })
      .json<ApiResponse<(Corporate & { user: User | null })[]>>();

    return response.data;
  }
}
