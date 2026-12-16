import type {
  StartDelegatedSessionRequest,
  StartDelegatedSessionResult,
} from "@nclarityai/contracts";

import { HttpClient } from "@/core/services/client";
import { ApiResponse } from "@/core/types";

// `handoffCode` ships in the next @nclarityai/contracts publish.
export type StartedDelegatedSession = StartDelegatedSessionResult & {
  handoffCode: string | null;
};

export default class DelegatedSessionsService extends HttpClient {
  static async start(
    params: StartDelegatedSessionRequest,
  ): Promise<StartedDelegatedSession> {
    const response = await DelegatedSessionsService.client
      .post("v3/delegated-sessions", { json: params })
      .json<ApiResponse<StartedDelegatedSession>>();

    return response.data;
  }

  static async createHandoff(sessionId: string): Promise<{ code: string }> {
    const response = await DelegatedSessionsService.client
      .post(`v3/delegated-sessions/${sessionId}/handoff`)
      .json<ApiResponse<{ code: string; expiresInSeconds: number }>>();

    return response.data;
  }

  static async end(sessionId: string): Promise<void> {
    await DelegatedSessionsService.client
      .delete(`v3/delegated-sessions/${sessionId}`)
      .json<ApiResponse<unknown>>();
  }
}
