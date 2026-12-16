"use client";

import { Button, TableComponent as Table, TableBody } from "@nclarity/ui";
import { InsightFrequency, RuleType } from "@nclarityai/contracts";

import { useGetRuleDetailQuery } from "@/app/(private)/insights/_core/hooks/customInsights.queries";
import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";
import { useGetCbmHistoryRelapsesPaginatedQuery } from "../../queries";
import { Relapse } from "../../services/client";
import { CBMTableSkeleton } from "../CbmTableSkeleton";
import { CbmTableHeader } from "../buildingTable/components";
import { DataLogRow } from "./dataLogRow";

export function DataLogsTable({
  equipmentId,
  insightRuleId,
  cbmHistoryId,
  timezone,
}: {
  equipmentId: string;
  insightRuleId: string;
  cbmHistoryId: string;
  timezone?: string;
}) {
  const insightQuery = useGetRuleDetailQuery(insightRuleId);
  const equipment = useGetEquipmentByIdQuery(equipmentId);

  const relapsesQuery = useGetCbmHistoryRelapsesPaginatedQuery({
    cbmHistoryId,
    take: 10,
  });

  const isLoading =
    insightQuery.isLoading || equipment.isLoading || relapsesQuery.isLoading;

  if (isLoading) {
    return <CBMTableSkeleton />;
  }

  const allRelapses: Relapse[] =
    relapsesQuery.data?.pages.flatMap((page) => page.data) ?? [];

  const shouldGroup = insightQuery.data?.type === RuleType.Trendy;

  let groupedRelapses: Relapse[][] = [allRelapses];

  if (shouldGroup) {
    const frequency = insightQuery.data?.frequency?.times ?? 1;

    groupedRelapses = [];

    for (let i = 0; i < allRelapses.length; i += frequency) {
      groupedRelapses.push(allRelapses.slice(i, i + frequency));
    }
  }

  return (
    <Table className="w-full border-collapse">
      <CbmTableHeader
        labels={["Data log #", "Timestamp", "", "Duration Type", "Period"]}
      />
      <TableBody className="w-full bg-white">
        {groupedRelapses.map((group, index) => (
          <DataLogRow
            key={index}
            equipmentId={equipmentId}
            equipmentProfileId={equipment.data?.documentId}
            relapses={group}
            frequency={insightQuery.data?.frequency as InsightFrequency}
            timezone={timezone}
          />
        ))}

        {relapsesQuery.hasNextPage ? (
          <tr>
            <td colSpan={5} className="py-4 text-center">
              <Button
                type="button"
                variant="outlined"
                className="w-full border-none"
                disabled={!relapsesQuery.hasNextPage}
                isLoading={relapsesQuery.isFetchingNextPage}
                onClick={() => relapsesQuery.fetchNextPage()}
              >
                Load more
              </Button>
            </td>
          </tr>
        ) : null}
      </TableBody>
    </Table>
  );
}
