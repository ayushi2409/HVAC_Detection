import { cookies } from "next/headers";

import { env } from "@/env/client";
import { MiddlewareFactory } from "@/middlewares/factory";

export const posthogMiddleware: MiddlewareFactory = (next) => {
  return async (req, _event, response) => {
    const ph_cookie_key = `ph_${env.NEXT_PUBLIC_POSTHOG_KEY}_posthog`;
    const cookie = cookies().get(ph_cookie_key);
    const userId = cookies().get("userId")?.value;

    let distinct_id;

    if (cookie) {
      distinct_id = JSON.parse(cookie.value).distinct_id;
    } else {
      distinct_id = userId ?? crypto.randomUUID();
    }

    const requestOptions = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        api_key: env.NEXT_PUBLIC_POSTHOG_KEY,
        distinct_id: distinct_id,
      }),
    };

    try {
      const ph_request = await fetch(
        `${env.NEXT_PUBLIC_POSTHOG_HOST}/decide?v=4`,
        requestOptions,
      );
      const data = await ph_request.json();

      const bootstrapData = {
        distinctID: distinct_id,
        featureFlags: data.flags,
      };

      response.cookies.set("ff_bootstrap", JSON.stringify(bootstrapData), {
        domain: env.NEXT_PUBLIC_COOKIE_DOMAIN,
        path: "/",
        sameSite: "strict",
        expires: new Date(Date.now() + 1000 * 60 * 60 * 12),
      });
    } catch {
      // PostHog unreachable — continue without feature flag bootstrap
    }

    return next(req, _event, response);
  };
};
