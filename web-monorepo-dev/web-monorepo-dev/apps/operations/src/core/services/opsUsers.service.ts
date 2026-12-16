import { AxiosResponse } from "axios";

import { HttpClient } from "@/core/services/client";
import { privateAxios } from "../../config/axios.config";
import { OpsUserFormAttributes } from "../../views/OpsUsers/OpsUserForm/OpsUserForm.component";
import { ApiResponse, OpsUserAttributes } from "../types";

export type GetAllOpsUsersResponseData = Array<OpsUserAttributes>;
export type GetAllOpsUsersResponse = ApiResponse<GetAllOpsUsersResponseData>;

export type CreateOpsUserResponseData = OpsUserAttributes;
export type CreateOpsUserResponse = ApiResponse<CreateOpsUserResponseData>;

export type UpdateOpsUserResponseData = OpsUserAttributes;
export type UpdateOpsUserResponse = ApiResponse<UpdateOpsUserResponseData>;

export type DeleteOpsUserResponseData = OpsUserAttributes;
export type DeleteOpsUserResponse = ApiResponse<DeleteOpsUserResponseData>;

export type UpdateOpsUserPasswordResponse = ApiResponse<undefined>;

export default class OpsUsersService {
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

    const response = await HttpClient.client
      .get("v3/ops-users", {
        searchParams,
      })
      .json<GetAllOpsUsersResponse>();

    return response.data;
  }

  static async createOpsUser(user: OpsUserFormAttributes) {
    const response = await privateAxios.post<
      CreateOpsUserResponse,
      AxiosResponse<CreateOpsUserResponse>
    >("/v3/ops-users", user);

    return response.data;
  }

  static async editOpsUser({
    id,
    ...user
  }: OpsUserFormAttributes & { id: number }) {
    const response = await privateAxios.put<
      UpdateOpsUserResponse,
      AxiosResponse<UpdateOpsUserResponse>,
      OpsUserFormAttributes
    >(`/v3/ops-users/${id}`, user);

    return response.data;
  }

  static async deleteOpsUser(id: number) {
    const response = await privateAxios.delete<DeleteOpsUserResponse>(
      `/v3/ops-users/${id}`,
    );

    return response.data;
  }

  static async resetPassword(id: number) {
    const response = await privateAxios.patch<UpdateOpsUserPasswordResponse>(
      `/v3/ops-users/${id}/reset-password`,
    );

    return response;
  }
}
