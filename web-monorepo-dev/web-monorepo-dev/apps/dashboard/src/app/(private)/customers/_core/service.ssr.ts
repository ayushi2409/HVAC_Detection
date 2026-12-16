import { HttpClient } from "@/core/services/SsrService";
import type { GetAllCustomersResponse } from "@/core/services/customers.service";

export default class SsrCustomersService {
  static async getAllCustomers() {
    const response = await HttpClient.client(
      "v3/customers",
    ).json<GetAllCustomersResponse>();

    return response.data;
  }
}
