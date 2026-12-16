import { ApiResponse } from "@nclarity/shared";

import { SsrHttpClient } from "@/core/services/SsrService";
import { OpsUserAttributes } from "@/core/types";

export default class SsrOpsUsersService {
  static async getAllOpsUsers(paginate = false, page = 0, pageSize = 30) {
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
      .get("v3/ops-users", {
        searchParams,
      })
      .json<ApiResponse<Array<OpsUserAttributes>>>();

    return response.data;
  }
}
