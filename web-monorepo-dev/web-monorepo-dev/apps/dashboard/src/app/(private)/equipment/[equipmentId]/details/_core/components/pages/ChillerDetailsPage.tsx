import tz_lookup from "tz-lookup";

import { LazyMountWrapper } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/shared/lazyMountWrapper";
import { PageWrapper } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/shared/wrapper";
import { SsrChartsService } from "@/app/(private)/equipment/_core/charts.service";
import { SsrEquipmentService } from "@/app/(private)/equipment/_core/service.ssr";
import { ChilledWaterLoopChart } from "../charts/chilledWaterLoopChart";
import { ChillerAirChart } from "../charts/chillerAirChart";
import { ChillerElectricChart } from "../charts/chillerElectricChart";
import { RefrigerantCycleChart } from "../charts/refrigerantCycleChart";

type ChillerDetailsPageProps = {
  equipmentId: string;
};

export default async function ChillerDetailsPage({
  equipmentId,
}: ChillerDetailsPageProps) {
  const equipment = await SsrEquipmentService.getEquipmentById(equipmentId);
  const equipmentProfile = equipment.profile;
  const equipmentName =
    equipmentProfile?.data?.equipmentInfo?.System?.Name ?? "";
  const measures = await SsrChartsService.getChartMeasures<true>({
    sorted: true,
  });
  const timezone = tz_lookup(
    equipment.building.latitude,
    equipment.building.longitude,
  );

  return (
    <PageWrapper>
      <div className="hidden">{equipment.deviceId}</div>
      <LazyMountWrapper>
        <RefrigerantCycleChart
          buildingTimezone={timezone}
          measures={measures}
          equipmentProfile={equipmentProfile}
          buildingId={equipment.building.id}
          buildingName={equipment.building.name}
          equipmentName={equipmentName}
        />
      </LazyMountWrapper>
      <LazyMountWrapper>
        <ChilledWaterLoopChart
          buildingTimezone={timezone}
          measures={measures}
          equipmentProfile={equipmentProfile}
          buildingId={equipment.building.id}
          buildingName={equipment.building.name}
          equipmentName={equipmentName}
        />
      </LazyMountWrapper>
      <LazyMountWrapper>
        <ChillerAirChart
          buildingTimezone={timezone}
          measures={measures}
          equipmentProfile={equipmentProfile}
          buildingId={equipment.building.id}
          buildingName={equipment.building.name}
          equipmentName={equipmentName}
        />
      </LazyMountWrapper>
      <LazyMountWrapper>
        <ChillerElectricChart
          buildingTimezone={timezone}
          measures={measures}
          buildingId={equipment.building.id}
          buildingName={equipment.building.name}
          equipmentName={equipmentName}
        />
      </LazyMountWrapper>
    </PageWrapper>
  );
}
