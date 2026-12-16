import type { BroadcastMessage } from "@nclarityai/contracts";

import { HttpClient } from "@/core/services/client";
import { ApiResponse } from "@/core/types";
import type { BroadcastMessageFormValues } from "../validations/messageSchema";

export default class BroadcastMessagesService extends HttpClient {
  static async getAllMessages(
    channel: string,
    date?: string,
  ): Promise<BroadcastMessage[]> {
    const params = new URLSearchParams();

    params.set("channel", channel);
    if (date) {
      params.set("date", date);
    }

    const response = await BroadcastMessagesService.client
      .get("v3/broadcast-message", {
        searchParams: params,
      })
      .json<ApiResponse<BroadcastMessage[]>>();

    return response.data;
  }

  static async addMessage(message: BroadcastMessageFormValues) {
    const response = await BroadcastMessagesService.client
      .post("v3/broadcast-message", {
        json: message,
      })
      .json<ApiResponse<BroadcastMessage>>();

    return response.data;
  }

  static async editMessage(
    messageId: string,
    message: BroadcastMessageFormValues,
  ) {
    const response = await BroadcastMessagesService.client
      .patch(`v3/broadcast-message/${messageId}`, {
        json: message,
      })
      .json<ApiResponse<BroadcastMessage>>();

    return response.data;
  }

  static async getOneMessage(messageId: string) {
    const response = await BroadcastMessagesService.client
      .get(`v3/broadcast-message/${messageId}`)
      .json<ApiResponse<BroadcastMessage>>();

    return response.data;
  }

  static async deleteMessage(messageId: string) {
    const response = await BroadcastMessagesService.client
      .delete(`v3/broadcast-message/${messageId}`)
      .json<ApiResponse<BroadcastMessage>>();

    return response.data;
  }
}
