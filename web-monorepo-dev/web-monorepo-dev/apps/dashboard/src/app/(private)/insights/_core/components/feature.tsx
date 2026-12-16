"use client";

import { AgTable } from "@nclarity/ui";
import { CompositeRule } from "@nclarityai/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Fragment, useCallback, useMemo, useState } from "react";

import { ResolveInsightAlerts } from "@/app/(private)/insights/_core/components/resolve";
import Loader from "@/components/loader/Loader";
import { customInsightsKeys } from "@/core/factories/queryKeys.factory";
import { useInsightsFeature } from "../hooks/useInsightsFeature";
import { buildAgGridColumns } from "./columns";
import { DeleteInsight } from "./delete";

export function InsightsFeature() {
  const [shouldDelete, setShouldDelete] = useState<CompositeRule | undefined>();
  const [shouldResolveInsight, setShouldResolveInsight] = useState<string>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { rulesQuery } = useInsightsFeature();

  const customInsightsQuery = rulesQuery;

  const dataMemo = useMemo(() => {
    return customInsightsQuery.data;
  }, [customInsightsQuery]);

  const handleEdit = useCallback(
    (id: string) => {
      router.push(`/insights/${id}/edit`);
    },
    [router],
  );

  const handleDelete = useCallback((rule: CompositeRule) => {
    setShouldDelete(rule);
  }, []);

  const handleResolve = useCallback((id: string) => {
    setShouldResolveInsight(id);
  }, []);

  const insightsGridColumns = useMemo(
    () =>
      buildAgGridColumns({
        onEdit: handleEdit,
        onDelete: handleDelete,
        onResolve: handleResolve,
      }),
    [handleEdit, handleDelete, handleResolve],
  );

  return (
    <Fragment>
      <main className="my-4">
        {customInsightsQuery.isLoading ? <Loader /> : null}
        {customInsightsQuery?.isSuccess ? (
          <AgTable
            key={customInsightsQuery.dataUpdatedAt}
            rowData={dataMemo as CompositeRule[]}
            columnDefs={insightsGridColumns}
            loading={customInsightsQuery.isLoading}
            tableKey="insights-list"
            autoSizeStrategy={{
              type: "fitGridWidth",
            }}
          />
        ) : null}
      </main>
      {shouldDelete !== undefined ? (
        <DeleteInsight
          values={shouldDelete}
          onCancel={() => setShouldDelete(undefined)}
          onSuccess={() => {
            queryClient.invalidateQueries(customInsightsKeys.paginate(12));
            setShouldDelete(undefined);
          }}
        />
      ) : null}
      {shouldResolveInsight !== undefined ? (
        <ResolveInsightAlerts
          ruleId={shouldResolveInsight}
          onCancel={() => setShouldResolveInsight(undefined)}
          onSuccess={() => {
            setShouldResolveInsight(undefined);
          }}
        />
      ) : null}
    </Fragment>
  );
}
