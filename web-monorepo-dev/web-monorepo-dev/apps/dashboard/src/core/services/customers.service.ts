import {
  Building,
  Corporate,
  Customer,
  RuleAlertSeverity,
} from "@nclarityai/contracts";

import { WebHttpClient } from "@/core/services/service";
import { FormCustomer } from "../../features/customer-list/validations/customerInfoFormSchema";
import { ApiResponse } from "../types";

export type CustomerWithBuildings = Customer & {
  customerBuildings: (Building & { condition?: RuleAlertSeverity })[];
};
export type GetAllCustomersResponseData = CustomerWithBuildings[];
export type GetAllCustomersResponse = ApiResponse<GetAllCustomersResponseData>;

export type CreateCustomerResponseData = Customer & {
  corporate: Corporate;
  logo: string;
};
export type CreateCustomerResponse = ApiResponse<CreateCustomerResponseData>;

export type GetCustomerResponseData = CustomerWithBuildings;
export type GetCustomerResponse = ApiResponse<GetCustomerResponseData>;

export type UpdateCustomerResponseData = Customer;
export type UpdateCustomerResponse = ApiResponse<UpdateCustomerResponseData>;

export default class CustomersService {
  static async getAllCustomers() {
    const response = await WebHttpClient.client(
      "v3/customers",
    ).json<GetAllCustomersResponse>();

    return response;
  }

  static async getAllCustomerPaginated(
    take: number,
    cursor?: string,
  ): Promise<GetAllCustomersResponse> {
    const response = await WebHttpClient.client
      .get("v3/customers", {
        searchParams: cursor
          ? {
              take,
              cursor,
            }
          : {
              take,
            },
      })
      .json<GetAllCustomersResponse>();

    return response;
  }

  static async createNewCustomer(
    customerData: FormCustomer,
  ): Promise<CreateCustomerResponseData> {
    const response = await WebHttpClient.client
      .post("v3/customers", {
        json: customerData,
      })
      .json<CreateCustomerResponse>();

    return response.data;
  }

  static async getCustomer(id: string): Promise<GetCustomerResponseData> {
    const response = await WebHttpClient.client
      .get(`v3/customers/${id}`)
      .json<GetCustomerResponse>();

    return response.data;
  }

  static async deleteCustomer(id: string) {
    const response = await WebHttpClient.client
      .delete(`v3/customers/${id}`)
      .json<ApiResponse<Customer>>();

    return response.data;
  }

  static async updateCustomer(
    customerId: string,
    customerData: FormCustomer & { regions?: string[]; logo: string },
  ): Promise<UpdateCustomerResponseData> {
    const response = await WebHttpClient.client
      .put(`v3/customers/${customerId}`, {
        json: customerData,
      })
      .json<UpdateCustomerResponse>();

    return response.data;
  }

  static async createCustomerLogo(params: {
    customerId: string;
    customerLogo: File;
  }): Promise<CreateCustomerResponseData> {
    const response = await WebHttpClient.client
      .post(`v3/customers/${params.customerId}/logo`, {
        body: params.customerLogo,
        headers: {
          "Content-Type": params.customerLogo.type,
        },
      })
      .json<CreateCustomerResponse>();

    return response.data;
  }
}
