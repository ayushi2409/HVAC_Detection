"use client";

import { HttpClient } from "@/core/services/client";
import type { ApiResponse } from "@/core/types";

type ShellCommandPayload = {
  command: string;
};

export type ShellActionResponse = {
  actionId: string;
  actionType: string;
  status: string;
  createdAt: string;
  deviceResponse?: string[];
};

export class TerminalService extends HttpClient {
  static async syncLiveData(deviceId: string, value: 0 | 1): Promise<void> {
    await TerminalService.client
      .post(`v3/device/${deviceId}/actions`, {
        json: {
          actionType: "syncConfig",
          payload: { config: { liveData: value } },
        },
      })
      .json<ApiResponse<unknown>>();
  }

  static async executeShellCommand(
    deviceId: string,
    payload: ShellCommandPayload,
    signal?: AbortSignal,
  ): Promise<ShellActionResponse> {
    const response = await TerminalService.client
      .post(`v3/device/${deviceId}/actions`, {
        json: { actionType: "shell", payload },
        signal,
      })
      .json<ApiResponse<ShellActionResponse>>();

    return response.data;
  }
}
