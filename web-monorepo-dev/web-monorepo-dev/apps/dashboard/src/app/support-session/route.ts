import ky from "ky";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

import { readSupportSessionClaims } from "@/core/services/supportSession.service";
import { env } from "@/env/client";

type ExchangeResult = {
  data: { accessToken: string; expiresInSeconds: number };
};

const SESSION_COOKIE = "token";

function readAccessToken(cookieValue: string | undefined) {
  if (!cookieValue) {
    return undefined;
  }

  try {
    return (JSON.parse(cookieValue) as { accessToken?: string }).accessToken;
  } catch {
    return undefined;
  }
}

/**
 * Behind the local nginx gateway `request.nextUrl` holds the server's own
 * address, not the host the browser used. A relative Location keeps the
 * browser on the domain it came from, which is also the cookie's domain.
 */
function redirectTo(path: string) {
  return new NextResponse(null, { status: 307, headers: { Location: path } });
}

/**
 * The token's own expiry says nothing about termination, so ask the server
 * whether the session this browser holds is still active.
 */
async function sessionIsLive(sessionId: string, accessToken: string) {
  try {
    const result = await ky
      .get(`v3/delegated-sessions/${sessionId}`, {
        prefixUrl: env.NEXT_PUBLIC_API_URL,
        headers: { Authorization: `Bearer ${accessToken}` },
        retry: 0,
      })
      .json<{ data: { status: string } }>();

    return result.data.status === "Active";
  } catch {
    return false;
  }
}

/**
 * Redeems the handoff code Operations minted and opens the customer's
 * Dashboard. A route handler, not a page: there is no UI, and no client
 * effect can re-run the exchange and spend the code.
 */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const store = cookies();
  const accessToken = readAccessToken(store.get(SESSION_COOKIE)?.value);
  const held = readSupportSessionClaims(accessToken);

  // Reuse the open session, but only if the server still calls it active.
  if (
    held &&
    accessToken &&
    held.expiresAt * 1000 > Date.now() &&
    (await sessionIsLive(held.sessionId, accessToken))
  ) {
    return redirectTo("/");
  }

  if (!code) {
    return redirectTo("/login?supportSession=missing");
  }

  try {
    const result = await ky
      .post("v3/authentication/dashboard/support-session/exchange", {
        prefixUrl: env.NEXT_PUBLIC_API_URL,
        json: { code },
        retry: 0,
      })
      .json<ExchangeResult>();

    const response = redirectTo("/");

    // Same shape setTokenCookie writes, so the client reads it unchanged.
    response.cookies.set({
      name: SESSION_COOKIE,
      value: JSON.stringify({ accessToken: result.data.accessToken }),
      path: "/",
      sameSite: "strict",
      domain: env.NEXT_PUBLIC_COOKIE_DOMAIN,
      maxAge: result.data.expiresInSeconds,
    });

    return response;
  } catch {
    return redirectTo("/login?supportSession=invalid");
  }
}
