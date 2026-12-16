import type { Corporate, Region, User } from "@nclarityai/contracts";

import {
  UserCreationFormValues,
  UserEditFormValues,
} from "@/app/(private)/account/_core/types";
import { ApiResponse } from "../types";
import { WebHttpClient } from "./service";

export type GetAllUsersResponseData = User & {
  account: Corporate;
  regions: Region[];
};

export type GetAllUsersResponse = ApiResponse<GetAllUsersResponseData[]>;

export default class UsersService {
  static async createUser(values: UserCreationFormValues) {
    return await WebHttpClient.client
      .post("v3/users", {
        json: values,
      })
      .json<ApiResponse<User>>();
  }

  static async deleteUser(userId: number) {
    return await WebHttpClient.client
      .delete(`v3/users/${userId}`)
      .json<unknown>();
  }

  static editUser(values: UserEditFormValues) {
    return WebHttpClient.client
      .put(`v3/users/${values.id}`, {
        json: values,
      })
      .json<ApiResponse<User>>();
  }

  static async getAllUsers() {
    const response = await WebHttpClient.client
      .get("v3/users")
      .json<ApiResponse<GetAllUsersResponseData[]>>();

    return response.data;
  }

  static async getUser(userId: number) {
    const response = await WebHttpClient.client
      .get(`v3/users/${userId}`)
      .json<ApiResponse<User>>();

    return response.data;
  }

  static async getAllUsersPaginated(
    take: number,
    nextCursor?: string,
  ): Promise<GetAllUsersResponse> {
    const searchParams: Record<string, string> = {
      take: take.toString(),
    };

    if (nextCursor) {
      searchParams.cursor = nextCursor;
    }

    const response = await WebHttpClient.client
      .get("v3/users", {
        searchParams,
      })
      .json<ApiResponse<GetAllUsersResponseData[]>>();

    return response;
  }
}
