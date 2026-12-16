import Cookies from "universal-cookie";

import { env } from "@/env/client";

type TokenCookie = {
  accessToken?: string;
  refreshToken?: string;
};

export const cookiesInstance = new Cookies();
const cookieUserTokenKey = "token";

export function setTokenCookie(token: TokenCookie) {
  cookiesInstance.set(cookieUserTokenKey, token, {
    path: "/",
    sameSite: "strict",
    expires: new Date(Date.now() + 1000 * 60 * 60 * 48),
    domain: env.NEXT_PUBLIC_COOKIE_DOMAIN,
  });
}

export function getTokenCookie(): TokenCookie | undefined {
  return cookiesInstance.get(cookieUserTokenKey) as TokenCookie | undefined;
}

export function removeTokenCookie() {
  // Deletion must use the same path/domain the cookie was set with, otherwise
  // the browser keeps the original cookie and the session survives logout.
  cookiesInstance.remove(cookieUserTokenKey, {
    path: "/",
    domain: env.NEXT_PUBLIC_COOKIE_DOMAIN,
  });
}
