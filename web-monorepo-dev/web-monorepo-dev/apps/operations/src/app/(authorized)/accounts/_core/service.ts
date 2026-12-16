import {
  Building,
  Corporate,
  Customer,
  Equipment,
  User,
  UserRole,
} from "@nclarityai/contracts";
import { AxiosResponse } from "axios";

import { AccountFormAttributes } from "@/app/(authorized)/accounts/_core/validations/accountSchema";
import { privateAxios } from "@/config/axios.config";
import { HttpClient } from "@/core/services/client";
import { ApiResponse, PaginationQueryParams } from "@/core/types";

/* eslint-enable camelcase */
export type AccountAttributes = Corporate & {
  user: User | null;
};

export type AccountsArray = AccountAttributes[];

export type AccountResponse = ApiResponse<AccountsArray>;

export type AccountAddAndDeleteResponse = {
  status: string;
  data: ReadonlyArray<AccountAttributes>;
};

export type AccountEditResponse = {
  status: string;
  data: AccountAttributes;
};

export type AccountQueryParams = PaginationQueryParams<AccountResponse>;

export type GetUsersForAccountAndRoleResponse = ApiResponse<User[]>;

export default class AccountsService {
  static async getAllAccounts(
    paginate = false,
    page = 0,
    pageSize = 30,
  ): Promise<AccountsArray> {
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
      .get("v3/accounts", {
        searchParams,
      })
      .json<ApiResponse<AccountsArray>>();

    return response.data;
  }

  static async getAccount<
    TExpand extends { equipment?: boolean } = {
      equipment?: boolean;
    },
  >(id: string, expand?: TExpand) {
    const searchParams = new URLSearchParams();
    const newExpand = {
      ...expand,
      customers: true,
      buildings: true,
    };

    if (newExpand) {
      searchParams.append("expand", Object.keys(newExpand).join(","));
    }

    const response = await HttpClient.client
      .get(`v3/accounts/${id}`, {
        searchParams,
      })
      .json<
        ApiResponse<
          AccountAttributes & {
            customers: (Customer & {
              customerBuildings: (Building & {
                equipment: TExpand extends { equipment: true }
                  ? Equipment[]
                  : never;
              })[];
            })[];
          }
        >
      >();

    return response.data;
  }

  static async createAccount(
    values: AccountFormAttributes,
  ): Promise<AccountAddAndDeleteResponse> {
    const response = await privateAxios.post<AccountAddAndDeleteResponse>(
      "/v3/accounts",
      values,
    );

    return response.data;
  }

  static async editAccount(
    values: AccountFormAttributes & { id: number; mainUserId: number },
  ) {
    const response = await privateAxios.put<
      AccountEditResponse,
      AxiosResponse<AccountEditResponse>
    >(`/v3/accounts/${values.id}`, values);

    return response.data;
  }

  static async deleteAccount(id: number) {
    const response = await privateAxios.delete<
      AccountAddAndDeleteResponse,
      AxiosResponse<AccountAddAndDeleteResponse>
    >(`/v3/accounts/${id}`);

    return response.data;
  }

  static async getAccountUsers(
    accountId: number,
    usersRole?: UserRole,
  ): Promise<GetUsersForAccountAndRoleResponse> {
    const searchParams = new URLSearchParams();

    if (usersRole) {
      searchParams.append("role", usersRole);
    }

    return HttpClient.client
      .get(`v3/accounts/${accountId}/users`, { searchParams })
      .json<GetUsersForAccountAndRoleResponse>();
  }
}
