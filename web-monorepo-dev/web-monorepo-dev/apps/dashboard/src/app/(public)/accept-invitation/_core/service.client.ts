import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";

export type InvitationDetails = {
  email: string;
  companyName: string | null;
};

type InvitationResponse = ApiResponse<InvitationDetails>;

type AcceptResponse = ApiResponse<{
  accessToken: string;
  refreshToken: string;
}>;

export default class AcceptInvitationService {
  static async read(invitationToken: string) {
    const response = await WebHttpClient.publicClient
      .get("v3/authentication/dashboard/invitation", {
        searchParams: { invitationToken },
      })
      .json<InvitationResponse>();

    return response;
  }

  static async accept(payload: { invitationToken: string; password: string }) {
    const response = await WebHttpClient.publicClient
      .post("v3/authentication/dashboard/invitation/accept", { json: payload })
      .json<AcceptResponse>();

    return response;
  }
}
