import { HTTPError } from "ky";
import { NextRequest, NextResponse } from "next/server";

import { SsrAuthService } from "./core/services/auth.ssr";

export async function middleware(request: NextRequest) {
  const cookie = request.cookies.get("accessToken");
  const token = cookie?.value;

  if (!token) {
    console.log("no cookie, redirecting to login");

    return NextResponse.redirect(new URL("/auth/login", request.url), {
      status: 302,
    });
  }

  if (request.nextUrl.pathname === "/") {
    console.log("redirecting to /users");

    return NextResponse.redirect(new URL("/users", request.url), {
      status: 302,
    });
  }

  try {
    await SsrAuthService.getMe(token);
  } catch (error) {
    if (error instanceof HTTPError) {
      if (error.response.status === 401) {
        console.log("token expired or invalid, redirecting to login");

        return NextResponse.redirect(new URL("/auth/login", request.url), {
          status: 302,
        });
      } else if (error.response.status === 403) {
        // hub-006 US3: the staffer is no longer in the authorized operations
        // group — the backend revokes per-request, so a still-valid token no
        // longer grants access. Send them to login with the reason.
        console.log("staff no longer authorized, redirecting to login");

        return NextResponse.redirect(
          new URL(
            "/auth/login?error=staff_not_in_authorized_group",
            request.url,
          ),
          { status: 302 },
        );
      } else {
        console.error("unexpected error", error);

        return NextResponse.error();
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - login (login page)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|auth/*).*)",
  ],
};
