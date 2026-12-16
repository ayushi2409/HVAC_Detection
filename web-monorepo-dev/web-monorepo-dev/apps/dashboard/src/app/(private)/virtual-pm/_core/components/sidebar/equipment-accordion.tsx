"use client";

import {
  AcAirConditionerIcon,
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@nclarity/ui";
import { ChevronDownIcon } from "@heroicons/react/24/solid";
import { useQuery } from "@tanstack/react-query";

import { VirtualPMQueryKeys } from "../../queries/queryKeys";
import { VirtualPMService } from "../../services/client";
import {
  setInspectedEquipmentId,
  useInspectedEquipmentStore,
} from "../../store/inspected-equipment";
import { useSelectedSnapshotStore } from "../../store/selected-snapshot";
import { useVpmSessionStore } from "../../store/vpm-session-store";
import { TaskChecklist } from "./task-checklist";

type EquipmentItem = {
  id: string;
  name: string;
};

type EquipmentAccordionProps = {
  sessionId: string;
  equipment: EquipmentItem[];
};

function EquipmentAccordionRow({
  sessionId,
  equipment,
}: {
  sessionId: string;
  equipment: EquipmentItem;
}) {
  const { data: tasks = [], isLoading } = useQuery({
    queryKey: VirtualPMQueryKeys.tasks(sessionId, equipment.id),
    queryFn: () => VirtualPMService.getTasks(sessionId, equipment.id),
    staleTime: 0,
    select: (data) =>
      data
        .filter((t) => t.isActive)
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
  });

  const inUseSnapshotId = useVpmSessionStore(
    (state) =>
      state.selectedSnapshots.find((s) => s.equipmentId === equipment.id)
        ?.vpmSnapshotId,
  );

  const selectedSnapshotId = useSelectedSnapshotStore(
    (state) => state.selectedSnapshotId,
  );

  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const totalCount = tasks.length;

  return (
    <AccordionItem
      value={equipment.id}
      className="mb-2 overflow-hidden rounded-lg border border-solid border-gray-100 bg-white data-[state=open]:border-[#9E66CC]"
    >
      <AccordionTrigger
        asChild
        className="border-0 [&[data-state=open]>svg]:rotate-180"
      >
        <div className="flex w-full cursor-pointer items-center justify-between border-0 px-4 py-3 hover:bg-gray-50 [&[data-state=open]]:bg-purple-100">
          <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
            <AcAirConditionerIcon className="h-6 w-6 shrink-0 text-gray-700" />
            <div className="w-0 flex-1 text-left">
              <p className="m-0 truncate text-sm font-semibold text-gray-900">
                {equipment.name}
              </p>
              <p className="m-0 text-xs text-gray-500">
                {isLoading
                  ? "Loading tasks..."
                  : `${completedCount} of ${totalCount} Tasks Completed`}
              </p>
            </div>
          </div>
          <ChevronDownIcon className="h-5 w-5 shrink-0 text-gray-500 transition-transform duration-200" />
        </div>
      </AccordionTrigger>
      <AccordionContent className="bg-purple-100 pb-2">
        {isLoading ? (
          <div className="space-y-2 px-4 py-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-8 animate-pulse rounded bg-gray-200" />
            ))}
          </div>
        ) : (
          <TaskChecklist
            sessionId={sessionId}
            equipmentId={equipment.id}
            tasks={tasks}
            viewingSnapshotId={selectedSnapshotId}
            sessionSnapshotId={inUseSnapshotId}
          />
        )}
      </AccordionContent>
    </AccordionItem>
  );
}

export function EquipmentAccordion({
  sessionId,
  equipment,
}: EquipmentAccordionProps) {
  const { inspectedEquipmentId } = useInspectedEquipmentStore();

  const handleValueChange = (value: string) => {
    const index = equipment.findIndex((e) => e.id === value);

    if (index !== -1) {
      setInspectedEquipmentId(index, value);
    }
  };

  return (
    <Accordion
      collapsible
      type="single"
      className="w-full"
      value={inspectedEquipmentId}
      onValueChange={handleValueChange}
    >
      {equipment.map((item) => (
        <EquipmentAccordionRow
          key={item.id}
          sessionId={sessionId}
          equipment={item}
        />
      ))}
    </Accordion>
  );
}
