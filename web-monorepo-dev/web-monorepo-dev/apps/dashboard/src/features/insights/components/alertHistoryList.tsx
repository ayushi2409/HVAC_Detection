import { TextButton } from "@nclarity/ui";
import { Fragment } from "react";

import { useHistoryList } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useHistoryList";
import { InsightHistoryItem } from "@/features/insights/components/item";

export function AlertHistoryList(props: {
  alertId?: string;
  equipmentId: string;
  ruleId: string;
  profileId: string;
}) {
  const { alertId, ruleId, equipmentId, profileId } = props;

  const { alertHistoryQuery } = useHistoryList({
    alertId,
    ruleId,
    equipmentId,
  });

  const isButtonDisabled =
    !alertHistoryQuery.hasNextPage || alertHistoryQuery.isFetchingNextPage;
  let buttonMessage = alertHistoryQuery.isFetchingNextPage
    ? "Loading more..."
    : "Load More";

  buttonMessage = alertHistoryQuery.hasNextPage
    ? buttonMessage
    : "Nothing more to load";

  return (
    <Fragment>
      <h2 className="my-4">History</h2>
      {alertHistoryQuery.isLoading ? (
        <p className="text-center">Loading...</p>
      ) : null}
      {!alertHistoryQuery.data?.pages.length && alertHistoryQuery.isSuccess ? (
        <p className="text-center">No history available</p>
      ) : null}
      {alertHistoryQuery.data?.pages.length ? (
        <ul className="-mx-2 max-h-[200px] divide-x-0 divide-y divide-gray-100 overflow-y-auto p-0">
          {alertHistoryQuery.data?.pages.map((page) => {
            if (!page) {
              return null;
            }

            return page.data.map((item) => (
              <InsightHistoryItem
                key={item.id}
                item={item}
                profileId={profileId}
              />
            ));
          })}
        </ul>
      ) : null}
      <div className="mt-4 text-center">
        <TextButton
          variant="outlined"
          disabled={isButtonDisabled}
          onClick={() => void alertHistoryQuery.fetchNextPage()}
        >
          {buttonMessage}
        </TextButton>
      </div>
    </Fragment>
  );
}
