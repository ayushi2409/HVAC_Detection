import ky from "ky";

import { env } from "@/env/client";

export class HttpClient {
  static client = ky.extend({
    prefixUrl: env.NEXT_PUBLIC_API_URL,
    // ky defaults to a 10s request timeout, unrelated to and shorter than
    // the IoT Hub direct-method timeouts on the backend (30s per command,
    // and updateNetwork chains multiple commands with 15s waits between
    // them) — without this override the browser cancels the request
    // before the backend ever finishes responding.
    timeout: 120_000,
    retry: {
      limit: 0,
    },
    hooks: {
      beforeRequest: [
        (request) => {
          const token = HttpClient.getToken();

          if (!token) {
            return request;
          }

          request.headers.set("Authorization", `Bearer ${token}`);
          request.headers.set("Content-Type", "application/json");

          return request;
        },
      ],
    },
  });

  static getToken() {
    const accessToken = localStorage.getItem("accessToken");

    return accessToken ?? "";
  }
}
