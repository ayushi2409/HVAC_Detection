"use client";

import LogRocketClient from "logrocket";
import { useEffect } from "react";

import { env } from "@/env/client";

export function LogRocket() {
  useEffect(() => {
    const canRender =
      env.NEXT_PUBLIC_MODE === "staging" ||
      env.NEXT_PUBLIC_MODE === "production";

    if (canRender) {
      LogRocketClient.init(env.NEXT_PUBLIC_LOGROCKET_KEY);
    }
  }, []);

  return null;
}
