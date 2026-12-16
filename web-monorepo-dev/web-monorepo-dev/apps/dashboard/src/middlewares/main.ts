import { NextFetchEvent, NextRequest, NextResponse } from "next/server";

import { ChainMiddlewareType } from "@/middlewares/factory";

export function mainMiddleware(middleware: ChainMiddlewareType) {
  return async (request: NextRequest, event: NextFetchEvent) => {
    // The first middleware in the chain has to create the response
    // object and pass it down the chain.
    const response = NextResponse.next();

    // Call the next middleware and pass the request and response
    return middleware(request, event, response);
  };
}
