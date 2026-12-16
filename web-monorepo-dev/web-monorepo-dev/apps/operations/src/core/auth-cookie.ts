import { env } from "@/env/client";

/**
 * The one owner of the auth cookie's name and attributes. A cookie is only
 * removed when the delete carries the same name/path/domain it was written
 * with — the old logout cleared a differently-named, attribute-less cookie
 * and the real session cookie survived, leaving users stuck in SSR auth
 * redirects. Write and clear therefore live together here and nowhere else.
 */
const AUTH_COOKIE_NAME = "accessToken";

// Historical value carried over unchanged (it predates this module; the JWT
// inside expires far sooner and the SSR middleware re-validates it on every
// request, so the cookie lifetime is only an outer bound).
const AUTH_COOKIE_MAX_AGE_SECONDS = 1000 * 60 * 60;

function cookieAttributes(): string {
  return `path=/; domain=${env.NEXT_PUBLIC_COOKIE_DOMAIN}`;
}

export function setAuthCookie(accessToken: string): void {
  document.cookie = `${AUTH_COOKIE_NAME}=${accessToken}; ${cookieAttributes()}; max-age=${AUTH_COOKIE_MAX_AGE_SECONDS}`;
}

export function clearAuthCookie(): void {
  document.cookie = `${AUTH_COOKIE_NAME}=; ${cookieAttributes()}; max-age=0`;
}
