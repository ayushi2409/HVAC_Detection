import chalk from "ansis";
import ky from "ky";
import { cookies } from "next/headers";

import { env } from "@/env/client";

export class SsrHttpClient {
  static client = ky.extend({
    prefixUrl: env.NEXT_PUBLIC_API_URL,
    cache: "force-cache",
    retry: {
      limit: 0,
    },
    hooks: {
      beforeRequest: [
        (request) => {
          console.log(
            `\n${chalk.dim("[SsrHttpClient]")} ${chalk.bold(
              request.method,
            )} ${chalk.dim(request.url)}`,
          );
        },
        async (request) => {
          const token = SsrHttpClient.getToken();

          if (!token) {
            return request;
          }

          request.headers.set("Authorization", `Bearer ${token}`);
          request.headers.set("Content-Type", "application/json");

          return request;
        },
      ],
      beforeError: [
        async (error) => {
          const errorResponse = await error.response.clone().json();

          console.log(
            `${chalk.dim("|")} ${chalk.dim("Error: ")} ${JSON.stringify(
              errorResponse,
              null,
              2,
            )}`,
          );
          console.log();

          return error;
        },
      ],
      afterResponse: [
        (request, _options, response) => {
          const statusCode = response.ok
            ? chalk.green(`${response.status}`)
            : chalk.red(`${response.status}`);

          console.log(
            `${chalk.dim("|")} ${chalk.dim("Status:")} ${statusCode}`,
          );
          console.log(
            `${chalk.dim("|")} ${chalk.dim(
              "ContentLength:",
            )} ${response.headers.get("content-length")} bytes\n`,
          );
        },
      ],
    },
  });

  static getToken() {
    const cookiesStore = cookies();
    const token = cookiesStore.get("accessToken");

    return token?.value ?? "";
  }
}
