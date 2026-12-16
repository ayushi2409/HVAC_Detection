import { InsightHistory } from "@/app/(private)/dispatcher/_core/components/insight-history";
import { SsrAlertsService } from "@/app/(private)/insights/_core/service.ssr";

export default async function DispatcherInsightHistorySlot() {
  const alerts = await SsrAlertsService.getAlertsHistoryForCorporate({
    skip: 0,
    limit: 10,
  });

  return <InsightHistory initialAlerts={alerts} />;
}
