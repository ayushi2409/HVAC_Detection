"use client";

import { Hydrate } from "@tanstack/react-query";

export function ClientHydrate({
  children,
  dehydratedState,
}: {
  children: React.ReactNode;
  dehydratedState: unknown;
}) {
  return <Hydrate state={dehydratedState}>{children}</Hydrate>;
}
