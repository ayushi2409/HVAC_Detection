"use client";

import { useSidebarState } from "../../../store/use-sidebar-state";
import { RepairForm } from "./job/repair-form";
import { RepairList } from "./job/repair-list";
import { RepairDetail } from "./task/repair-detail";
import { RepairTaskForm } from "./task/repair-task-form";

type EquipmentItem = {
  id: string;
  name: string;
};

type RepairsTabProps = {
  sessionId: string;
  equipment: EquipmentItem[];
};

export function RepairsTab({ sessionId, equipment }: RepairsTabProps) {
  const view = useSidebarState((s) => s.repairsView);

  if (view === "create-repair") {
    return <RepairForm sessionId={sessionId} equipment={equipment} />;
  }

  if (view === "detail") {
    return <RepairDetail sessionId={sessionId} equipment={equipment} />;
  }

  if (view === "create-task") {
    return <RepairTaskForm sessionId={sessionId} equipment={equipment} />;
  }

  return <RepairList sessionId={sessionId} equipment={equipment} />;
}
