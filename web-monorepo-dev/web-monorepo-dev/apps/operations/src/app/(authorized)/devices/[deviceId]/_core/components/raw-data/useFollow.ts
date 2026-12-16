"use client";

import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { useCallback, useEffect, useRef } from "react";

import {
  DeviceService,
  type RawTelemetryPage,
} from "../../../../_core/services/client";
import { RAW_TELEMETRY_PAGE_SIZE } from "../../queries/useRawTelemetryQuery";

const FOLLOW_POLL_MS = 60_000;

export const FOLLOW_INACTIVITY_TIMEOUT_MS = 30 * 60_000;
export const FOLLOW_INACTIVITY_REASON =
  "Follow stopped after 30 minutes without activity";

type InfiniteQueryData = {
  pages: RawTelemetryPage[];
  pageParams: unknown[];
};

export type UseFollowParams = {
  deviceId: string;
  queryKey: QueryKey;
  from: string | null;
  enabled: boolean;
  onDisable: (reason: string) => void;
};

export type UseFollowReturn = {
  registerActivity: () => void;
};

/**
 * D-11: while Follow is on, polls the newest page every 60 s with `to`
 * pinned to "now", merges rows the cache does not already have into the
 * first page (dedupe by id, never touching already-loaded older pages so
 * their pagination cursors stay valid), and turns itself off after 30
 * minutes without interaction.
 */
export function useFollow({
  deviceId,
  queryKey,
  from,
  enabled,
  onDisable,
}: UseFollowParams): UseFollowReturn {
  const queryClient = useQueryClient();
  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onDisableRef = useRef(onDisable);

  onDisableRef.current = onDisable;

  const registerActivity = useCallback(() => {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);

    inactivityTimer.current = setTimeout(() => {
      onDisableRef.current(FOLLOW_INACTIVITY_REASON);
    }, FOLLOW_INACTIVITY_TIMEOUT_MS);
  }, []);

  const keyString = JSON.stringify(queryKey);

  useEffect(() => {
    if (!enabled) {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);

      return;
    }

    registerActivity();

    if (!from) return;

    const key = JSON.parse(keyString) as QueryKey;

    const poll = async () => {
      const current = queryClient.getQueryData<InfiniteQueryData>(key);
      const knownIds = new Set(
        current?.pages.flatMap((page) => page.rows.map((row) => row.id)) ?? [],
      );

      let page: RawTelemetryPage;

      try {
        page = await DeviceService.listRawTelemetry(deviceId, {
          from,
          to: DateTime.utc().toISO() as string,
          limit: RAW_TELEMETRY_PAGE_SIZE,
        });
      } catch {
        return;
      }

      const freshRows = page.rows.filter((row) => !knownIds.has(row.id));

      if (freshRows.length === 0) return;

      queryClient.setQueryData<InfiniteQueryData>(key, (old) => {
        if (!old || old.pages.length === 0) {
          return { pages: [page], pageParams: [undefined] };
        }

        const [firstPage, ...restPages] = old.pages;

        return {
          pages: [
            { ...firstPage, rows: [...freshRows, ...firstPage.rows] },
            ...restPages,
          ],
          pageParams: old.pageParams,
        };
      });
    };

    const interval = setInterval(() => {
      void poll();
    }, FOLLOW_POLL_MS);

    return () => {
      clearInterval(interval);
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, [enabled, deviceId, from, keyString, queryClient, registerActivity]);

  return { registerActivity };
}
