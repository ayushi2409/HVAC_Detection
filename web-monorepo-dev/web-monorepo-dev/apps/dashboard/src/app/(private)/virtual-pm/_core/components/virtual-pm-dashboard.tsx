import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import { Equipment } from "@nclarityai/contracts";
import Link from "next/link";

import { SsrIntegrationsService } from "@/app/(private)/account/_core/services.ssr";
import SsrBuildingsService from "@/app/(private)/buildings/_core/service.ssr";
import { DateRangeSelector } from "./date-range-selector";
import { VirtualPmEquipmentNavigator } from "./equipment-navigator";
import { ExportReport } from "./export-report";
import { VirtualPmMain } from "./main";
import { SidebarWrapper } from "./sidebar/Sidebar-wrapper";
import { SessionBanner } from "./sidebar/session-banner";
import { VpmTypeSelector } from "./vpm-type-selector";

interface VirtualPmDashboardProps {
  equipment?: Equipment[];
  buildingId: string;
}

export async function VirtualPmDashboard({
  equipment,
  buildingId,
}: VirtualPmDashboardProps) {
  const [building, siteMappings] = await Promise.all([
    SsrBuildingsService.getBuilding(buildingId),
    SsrIntegrationsService.getBuildOpsSiteMappings(),
  ]);

  const siteMappingId =
    siteMappings.find((m) => m.building.id === buildingId)?.mapping?.id ?? null;

  return (
    <div className="mt-4 flex flex-col space-y-6">
      <div className="flex flex-row items-center justify-between">
        <div className="flex flex-row items-center space-x-4">
          <Link
            href="/virtual-pm"
            className="flex items-center rounded-full p-2 hover:bg-gray-100"
          >
            <ChevronLeftIcon className="h-8 w-8 text-gray-700" />
          </Link>

          <div className="w-[270px] min-w-0 shrink">
            <VirtualPmEquipmentNavigator equipment={equipment} />
          </div>
          <div className="flex items-center space-x-2 rounded-full bg-gray-100 px-3 py-1">
            <span className="text-sm font-medium text-gray-700">
              {building?.name}
            </span>
          </div>
        </div>
        {equipment && equipment.length > 0 ? (
          <div className="flex flex-row items-center space-x-3">
            <ExportReport />
            <VpmTypeSelector />
            <DateRangeSelector />
          </div>
        ) : null}
      </div>
      <SessionBanner />

      <div className="flex flex-row items-stretch gap-4">
        <div className="h-[calc(100vh-180px)] min-w-0 flex-1 overflow-y-auto">
          <VirtualPmMain equipment={equipment} buildingId={buildingId} />
        </div>
        {equipment && equipment.length > 0 && siteMappingId ? (
          <SidebarWrapper equipment={equipment} siteMappingId={siteMappingId} />
        ) : null}
      </div>
    </div>
  );
}
