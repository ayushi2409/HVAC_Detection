"use client";

import { KeyValueRow } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/gauges/keyValueRow";
import { useFetchRefrigerantsList } from "@/app/(private)/equipment/[equipmentId]/edit/_core/hooks/useRefrigerantsList";

export function RefrigerantRow(props: { refrigerantId?: number }) {
  const { refrigerantId } = props;
  const refrigerantListQuery = useFetchRefrigerantsList();

  if (!refrigerantListQuery.data && refrigerantListQuery.isLoading) {
    return (
      <KeyValueRow
        label="Refrigerant"
        value={
          <div className="ml-5 animate-pulse">
            <div className="h-4 w-12 rounded-md bg-gray-200" />
          </div>
        }
      />
    );
  }

  const refrigerant = refrigerantListQuery.data?.find(
    (item) => item.refrigerantId === refrigerantId,
  );

  if (!refrigerant) {
    return <KeyValueRow label="Refrigerant" value="N/A" />;
  }

  return <KeyValueRow label="Refrigerant" value={refrigerant.name} />;
}
