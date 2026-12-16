"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@nclarity/ui";
import { useState } from "react";

import { useActiveSession } from "../../queries/useActiveSession";
import { useSidebarState } from "../../store/use-sidebar-state";
import { MaintenanceTab } from "./maintenance-tab";
import { RepairsTab } from "./repairs/repairs-tab";

type SidebarTab = "maintenance" | "repairs";

type EquipmentItem = {
  id: string;
  name: string;
};

type SidebarPanelProps = {
  buildingId: string;
  equipment: EquipmentItem[];
  jobName?: string;
  dueDate?: string;
  isUnmapped?: boolean;
};

export function SidebarPanel({
  buildingId,
  equipment,
  jobName,
  dueDate,
  isUnmapped,
}: SidebarPanelProps) {
  const { data: activeSession } = useActiveSession(buildingId);
  const effectiveSessionId = activeSession?.id;
  const isRepairsSubView = useSidebarState((s) => s.repairsView !== "list");
  const [activeTab, setActiveTab] = useState<SidebarTab>("maintenance");

  // A repairs sub-view (form/detail/task) implies the Repairs tab must be
  // active. Forcing the value here keeps Tabs and the sidebar store consistent
  // even if a sub-view is opened from outside the tab trigger (deep link,
  // keyboard shortcut, etc.).
  const effectiveTab: SidebarTab = isRepairsSubView ? "repairs" : activeTab;

  if (!effectiveSessionId) {
    return (
      <div className="flex h-full flex-col rounded-lg border border-solid border-gray-200 bg-white">
        <div className="border-0 border-b-2 border-solid border-gray-200 px-4 py-3">
          <h2 className="m-0 text-xl font-bold">Maintenance</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          <MaintenanceTab
            buildingId={buildingId}
            equipment={equipment}
            jobName={jobName}
            dueDate={dueDate}
            isUnmapped={isUnmapped}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col rounded-lg border border-solid border-gray-200 bg-white">
      <Tabs
        value={effectiveTab}
        className="flex h-full flex-col"
        onValueChange={(value) => setActiveTab(value as SidebarTab)}
      >
        {isRepairsSubView ? null : (
          <TabsList className=" border-outline-style w-full bg-white px-0">
            <TabsTrigger
              value="maintenance"
              className="border-bottom-2 h-10 flex-1 border-gray-300 text-lg data-[state=active]:border-b-2 data-[state=active]:bg-purple-100 data-[state=active]:text-gray-900"
            >
              Maintenance
            </TabsTrigger>

            <TabsTrigger
              value="repairs"
              className="border-bottom-2 h-10 flex-1 border-gray-300 text-lg data-[state=active]:border-b-2 data-[state=active]:bg-purple-100 data-[state=active]:text-gray-900"
            >
              Repairs
            </TabsTrigger>
          </TabsList>
        )}
        <TabsContent value="maintenance" className="flex-1 overflow-y-auto">
          <MaintenanceTab
            sessionId={effectiveSessionId}
            buildingId={buildingId}
            equipment={equipment}
            jobName={jobName}
            dueDate={dueDate}
            isUnmapped={isUnmapped}
          />
        </TabsContent>
        <TabsContent value="repairs" className="flex-1 overflow-y-auto">
          <RepairsTab sessionId={effectiveSessionId} equipment={equipment} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
