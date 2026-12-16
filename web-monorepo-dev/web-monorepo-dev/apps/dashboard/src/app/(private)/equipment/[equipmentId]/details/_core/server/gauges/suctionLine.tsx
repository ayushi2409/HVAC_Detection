import { SuctionLineGauge } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/gauges/suctionLineGauge";

export async function SuctionLineGaugeServer(props: {
  deviceId: string;
  refrigerantId: number;
}) {
  const { deviceId } = props;

  return <SuctionLineGauge deviceId={deviceId} />;
}
