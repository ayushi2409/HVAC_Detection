import { LiquidLineGauge } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/gauges/liquidLineGauge";
import { SsrRefrigerantsService } from "@/core/services/refrigerants.ssr";

export async function LiquidLineGaugeServer(props: {
  deviceId: string;
  refrigerantId: number;
}) {
  const { deviceId, refrigerantId } = props;

  const refrigerant = await SsrRefrigerantsService.getRefrigerantById(
    refrigerantId,
  );

  return <LiquidLineGauge refrigerant={refrigerant} deviceId={deviceId} />;
}
