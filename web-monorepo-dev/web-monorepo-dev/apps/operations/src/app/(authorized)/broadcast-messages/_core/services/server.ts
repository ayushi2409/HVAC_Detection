import type { BroadcastMessage } from "@nclarityai/contracts";

import { SsrHttpClient } from "@/core/services/SsrService";
import { ApiResponse } from "@/core/types";

export default class SsrBroadcastMessagesService extends SsrHttpClient {
  static async getAllMessages(
    channel: string,
    date?: string,
  ): Promise<BroadcastMessage[]> {
    const params = new URLSearchParams();

    params.set("channel", channel);
    if (date) {
      params.set("date", date);
    }

    const response = await SsrBroadcastMessagesService.client
      .get("v3/broadcast-message", {
        searchParams: params,
        cache: "no-store",
      })
      .json<ApiResponse<BroadcastMessage[]>>();

    return response.data;
  }

  static async getOneMessage(messageId: string): Promise<BroadcastMessage> {
    const response = await SsrBroadcastMessagesService.client
      .get(`v3/broadcast-message/${messageId}`)
      .json<ApiResponse<BroadcastMessage>>();

    return response.data;
  }
}
