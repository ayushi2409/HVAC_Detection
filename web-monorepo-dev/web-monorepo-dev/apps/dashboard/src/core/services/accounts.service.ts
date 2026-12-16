import { AxiosResponse } from "axios";

import { privateAxios } from "../../config/axios";
import { ApiResponse, EquipmentTag } from "../types";

export type GetTagsByAccountResponseData = EquipmentTag[];
export type GetTagsByAccountResponse =
  ApiResponse<GetTagsByAccountResponseData>;

export default class AccountsService {
  static async getTagsByAccount(accountId?: string) {
    const path = accountId
      ? `/v3/accounts/${accountId}/tags`
      : "/v3/accounts/tags";

    const response = await privateAxios.get<
      GetTagsByAccountResponse,
      AxiosResponse<GetTagsByAccountResponse>
    >(path);

    return response.data;
  }
}
