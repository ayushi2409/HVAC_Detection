import {
  BroadcastMessage,
  BroadcastMessageChannel,
} from "@nclarityai/contracts";

import { ApiResponse } from "../types";
import { PublicHttpClient } from "./publicSsrService";

export class BroadcastMessagesService extends PublicHttpClient {
  static async getActiveMessages() {
    const params = new URLSearchParams();
    const actualTime = new Date().toISOString();

    params.set("date", actualTime);
    params.set("channel", BroadcastMessageChannel.Web);

    const response = await PublicHttpClient.publicClient
      .get("v3/broadcast-message", {
        searchParams: params,
      })
      .json<ApiResponse<BroadcastMessage[]>>();

    return response;
  }
}
