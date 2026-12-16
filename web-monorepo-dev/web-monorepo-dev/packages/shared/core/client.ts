"use client";

import chalk from "ansis";
import ky, { type NormalizedOptions } from "ky";

import { cookiesInstance } from "../core/cookie";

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
      `\n${chalk.dim("[HttpClient]")} ${chalk.bold(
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
    prefixUrl: process.env.NEXT_PUBLIC_API_URL,
    hooks: {
      beforeRequest: [
        (request) => {
          const token = HttpClient.getToken();

          if (token) {
            request.headers.set("Authorization", `Bearer ${token.accessToken}`);
          }
        },
      ],
    },
  });

  static getToken(): { accessToken: string; refreshToken: string } | undefined {
    const token = cookiesInstance.get("token");

    return token ?? undefined;
  }
}
