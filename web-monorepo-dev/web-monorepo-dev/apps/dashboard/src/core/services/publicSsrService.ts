import ky from "ky";

import { env } from "@/env/client";

export class PublicHttpClient {
  static publicClient = ky.extend({
    prefixUrl: env.NEXT_PUBLIC_API_URL,
  });
}
