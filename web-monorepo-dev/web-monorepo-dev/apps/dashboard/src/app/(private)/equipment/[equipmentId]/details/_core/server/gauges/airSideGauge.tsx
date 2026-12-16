import { AirSideGauge } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/gauges/airSideGauge";
import { EmptyGauge } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/gauges/emptyGauge";
import { getAirSideGaugesQuery } from "@/app/(private)/equipment/[equipmentId]/details/_core/influxQueries";
import { SsrTelemetryService } from "@/app/(private)/equipment/_core/service.ssr";

export async function AirSideGaugeServer(props: { deviceId: string }) {
  const { deviceId } = props;

  const fluxQuery = getAirSideGaugesQuery({
    equipmentId: deviceId,
  });

  const telemetryData = await SsrTelemetryService.getTelemetryWithQuery(
    fluxQuery,
  );

  if (!telemetryData.length) {
    return <EmptyGauge gaugeType="airSide" />;
  }

  return (
    <AirSideGauge telemetryRecord={telemetryData[0]} deviceId={deviceId} />
  );
}
