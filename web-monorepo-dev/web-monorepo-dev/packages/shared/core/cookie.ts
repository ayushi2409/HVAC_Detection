import Cookies from "universal-cookie";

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
    domain: process.env.NEXT_PUBLIC_COOKIE_DOMAIN,
  });
}

export function getTokenCookie(): TokenCookie | undefined {
  return cookiesInstance.get(cookieUserTokenKey) as TokenCookie | undefined;
}

export function removeTokenCookie() {
  cookiesInstance.remove(cookieUserTokenKey);
}
