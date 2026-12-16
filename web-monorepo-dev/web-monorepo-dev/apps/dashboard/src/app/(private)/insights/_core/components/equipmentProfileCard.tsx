"use client";

import { makeHumanReadableString } from "@nclarity/shared";
import {
  Badge,
  SwitchField,
  TableBody,
  TableCell,
  TableComponent,
  TableHead,
  TableHeader,
  TableRow,
} from "@nclarity/ui";
import { CompositeRule } from "@nclarityai/contracts";
import { useParams } from "next/navigation";

import { useGetRulesQuery } from "@/app/(private)/insights/_core/hooks/customInsights.queries";
import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";
import { useActiveInsights } from "../hooks/useActiveInsights";

function RowRenderer(props: { ruleSet: CompositeRule }) {
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const { ruleSet } = props;

  const { mutation: ruleSetToEquipmentMutation } = useActiveInsights(ruleSet);

  const equipmentQuery = useGetEquipmentByIdQuery(equipmentId as string);

  const ruleSetToEquipmentPredicate = (insight: {
    insightRule: CompositeRule;
    isActive: boolean;
    equipmentId: string;
  }) => {
    return insight.insightRule?.id === ruleSet.id;
  };
  const ruleSetToEquipment = equipmentQuery.data?.insights
    ? equipmentQuery.data?.insights.find(ruleSetToEquipmentPredicate)
    : undefined;
  const value = ruleSetToEquipment?.isActive ?? false;

  if (equipmentQuery.isLoading || !equipmentQuery.data) {
    return (
      <TableRow className="animate-pulse">
        <TableCell>
          <div className="h-6 w-full rounded-md bg-gray-200" />
        </TableCell>
        <TableCell>
          <div className="h-6 w-full rounded-md bg-gray-200" />
        </TableCell>
        <TableCell>
          <div className="h-6 w-full rounded-md bg-gray-200" />
        </TableCell>
      </TableRow>
    );
  }

  return (
    <TableRow>
      <TableCell className="border-0 border-b border-solid border-gray-200 px-2 py-1">
        {ruleSet.alert.name}
      </TableCell>
      <TableCell className="border-0 border-b border-solid border-gray-200 px-2 py-1">
        <SwitchField
          className="my-0"
          checked={value}
          onCheckedChange={(event) => {
            ruleSetToEquipmentMutation.mutate({
              equipmentId: equipmentQuery.data?.id ?? "",
              ruleId: ruleSet?.id,
              isActive: event,
            });
          }}
        />
      </TableCell>
      <TableCell className="border-0 border-b border-solid border-gray-200 px-2 py-1">
        <Badge>{makeHumanReadableString(ruleSet.alert.severity)}</Badge>
      </TableCell>
    </TableRow>
  );
}

export function CustomInsightsCard(props: { rules: CompositeRule[] }) {
  const { rules } = props;
  const customInsightsQuery = useGetRulesQuery({
    initialData: rules,
  });

  return (
    <TableComponent className="pb-2 text-sm">
      <TableHeader>
        <TableRow>
          <TableHead className="border-0 border-b border-solid border-gray-200">
            Alert Name
          </TableHead>
          <TableHead className="border-0 border-b border-solid border-gray-200">
            Active
          </TableHead>
          <TableHead className="border-0 border-b border-solid border-gray-200">
            Severity
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customInsightsQuery.data?.map((ruleSet) => (
          <RowRenderer key={ruleSet?.id} ruleSet={ruleSet} />
        ))}
      </TableBody>
    </TableComponent>
  );
}
