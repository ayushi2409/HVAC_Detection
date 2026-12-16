"use client";

import { Button } from "@nclarity/ui/catalyst/button";
import { ICellRendererParams } from "ag-grid-community";
import { DateTime } from "luxon";

import { env } from "@/env/client";
import { ModelAccuracyRecord } from "../modelAccuracy.api";

export function FalsePositiveFeedbackDetail({
  data,
}: ICellRendererParams<ModelAccuracyRecord>) {
  if (!data) {
    return null;
  }

  return (
    <div className="max-h-80 overflow-auto p-4">
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {data.falsePositiveFeedback.map((entry) => {
          const insightUrl = new URL(
            "/active-insights",
            env.NEXT_PUBLIC_DASHBOARD_URL,
          );

          insightUrl.searchParams.set("id", String(entry.id));

          return (
            <li
              key={entry.id}
              className="rounded-md border border-solid border-gray-200 bg-white px-4 py-3"
            >
              <p className="m-0 text-xs font-semibold text-gray-500">
                {DateTime.fromISO(entry.createdAt).toLocaleString(
                  DateTime.DATE_MED,
                )}
              </p>
              <p className="m-0 mt-1 whitespace-pre-wrap text-sm text-black/80">
                {entry.feedback?.trim()
                  ? entry.feedback
                  : "No feedback recorded."}
              </p>
              <Button
                outline
                href={insightUrl.toString()}
                target="_blank"
                className="mt-3 text-xs"
              >
                View in Dashboard
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
