"use client";

import { TextButton } from "@nclarity/ui";
import {
  CardActions,
  CardContent,
  Card as MuiCard,
  Typography,
} from "@mui/material";
import { Fragment } from "react";

import Loader from "@/components/loader/Loader";
import { useListAlertsHistory } from "@/core/queries/alerts.queries";
import type { AlertHistoryResponse } from "@/core/services/alerts.service";
import { InsightHistoryItem } from "./item";

export function InsightHistory(props: { initialAlerts: AlertHistoryResponse }) {
  const { initialAlerts } = props;

  const insightsQuery = useListAlertsHistory(0, {
    initialData: {
      pages: [initialAlerts],
      pageParams: [0],
    },
  });

  const isButtonDisabled =
    !insightsQuery.hasNextPage || insightsQuery.isFetchingNextPage;
  let buttonMessage = insightsQuery.isFetchingNextPage
    ? "Loading more..."
    : "Load More";

  buttonMessage = insightsQuery.hasNextPage
    ? buttonMessage
    : "Nothing more to load";

  if (insightsQuery.isLoading) {
    return <Loader />;
  }

  return (
    <MuiCard
      classes={{
        root: "rounded-lg shadow-md",
      }}
    >
      <CardContent classes={{ root: "-my-2 p-0" }}>
        <Typography variant="h6" component="h2" classes={{ root: "p-4 pb-2" }}>
          Insight History
        </Typography>
        <div className="my-2 max-h-[20rem] overflow-y-auto">
          {insightsQuery.data?.pages.map((page) => {
            if (page.count === 0) {
              return (
                <Typography
                  key={JSON.stringify(page)}
                  variant="caption"
                  align="center"
                  className="block w-full px-4 py-2"
                >
                  No insights triggered for enabled pulses
                </Typography>
              );
            }

            return (
              <Fragment key={page.skip}>
                {page.data.map((alert) => (
                  <InsightHistoryItem
                    key={`${alert.id}${alert.time}`}
                    insight={alert}
                  />
                ))}
              </Fragment>
            );
          })}
        </div>
      </CardContent>
      <CardActions classes={{ root: "-m-2" }}>
        <TextButton
          isFullWidth
          variant="outlined"
          disabled={isButtonDisabled}
          onClick={() => void insightsQuery.fetchNextPage()}
        >
          {buttonMessage}
        </TextButton>
      </CardActions>
    </MuiCard>
  );
}
