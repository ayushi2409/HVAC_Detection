import chalk from "ansis";
import ky, { type NormalizedOptions } from "ky";
import { cookies } from "next/headers";

import { env } from "@/env/client";

export class HttpClient {
  static logger(
    request: Request,
    _options: NormalizedOptions,
    response: Response,
  ) {
    const statusCode =
      response.status < 300
        ? chalk.green(`${response.status}`)
        : chalk.red(`${response.status}`);

    console.log(
      `\n${chalk.dim("[SsrHttpClient]")} ${chalk.bold(
        request.method?.toLocaleUpperCase() ?? "GET",
      )} ${chalk.dim(request.url)}`,
    );
    console.log(`${chalk.dim("|")} ${chalk.dim("Status:")} ${statusCode}`);
    console.log(
      `${chalk.dim("|")} ${chalk.dim("ContentLength:")} ${response.headers.get(
        "content-length",
      )} bytes\n`,
    );
  }

  static client = ky.extend({
    prefixUrl: env.NEXT_PUBLIC_API_URL,
    hooks: {
      beforeRequest: [
        (request) => {
          const token = HttpClient.getToken();

          if (token) {
            request.headers.set("Authorization", `Bearer ${token.accessToken}`);
          }
        },
      ],
      afterResponse: [
        (request, _options, response) => {
          if (response.status >= 500) {
            HttpClient.logger(request, _options, response);
          }
        },
      ],
    },
  });

  static getToken(): { accessToken: string; refreshToken: string } | undefined {
    const cookiesStore = cookies();
    const token = cookiesStore.get("token");

    return token?.value ? JSON.parse(token.value) : undefined;
  }
}
