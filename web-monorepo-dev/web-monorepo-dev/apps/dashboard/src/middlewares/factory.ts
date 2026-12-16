import { NextMiddlewareResult } from "next/dist/server/web/types";
import { NextFetchEvent, NextRequest, NextResponse } from "next/server";

export type MiddlewareFactory = (
  middleware: ChainMiddlewareType,
) => ChainMiddlewareType;

export type ChainMiddlewareType = (
  request: NextRequest,
  event: NextFetchEvent,
  response: NextResponse,
) => NextMiddlewareResult | Promise<NextMiddlewareResult>;

export function stackMiddlewares(
  functions: MiddlewareFactory[] = [],
  index = 0,
): ChainMiddlewareType {
  const current = functions[index];

  if (current) {
    const next = stackMiddlewares(functions, index + 1);

    return current(next);
  }

  return (_req: NextRequest, _evt: NextFetchEvent, res: NextResponse) => {
    return res;
  };
}
