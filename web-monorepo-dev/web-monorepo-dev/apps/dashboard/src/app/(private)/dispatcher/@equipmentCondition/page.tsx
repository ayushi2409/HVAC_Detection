import { EquipmentStatusCard } from "@/app/(private)/dispatcher/_core/components/equipment-status";
import { SsrAlertsService } from "@/app/(private)/insights/_core/service.ssr";

export default async function DispatcherEquipmentConditionPage() {
  const severitySummary = await SsrAlertsService.getSeveritySummary();

  return <EquipmentStatusCard severitySummary={severitySummary} />;
}
