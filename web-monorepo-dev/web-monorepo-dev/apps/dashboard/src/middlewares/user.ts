import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { MiddlewareFactory } from "@/middlewares/factory";

export const loggedInMiddleware: MiddlewareFactory = (next) => {
  return (req, event, response) => {
    const store = cookies();
    const token = store.get("token");
    const tokenValue = token?.value;

    if (!tokenValue) {
      const loginUrl = new URL("/login", req.nextUrl);

      loginUrl.searchParams.set(
        "redirectTo",
        req.nextUrl.pathname + req.nextUrl.search,
      );

      return NextResponse.redirect(loginUrl);
    }

    return next(req, event, response);
  };
};
