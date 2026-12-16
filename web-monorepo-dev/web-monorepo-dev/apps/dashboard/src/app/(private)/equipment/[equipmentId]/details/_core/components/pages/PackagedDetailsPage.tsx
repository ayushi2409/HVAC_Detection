import { xEquipmentProfiles } from "@nclarityai/contracts";
import tz_lookup from "tz-lookup";

import { LazyMountWrapper } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/shared/lazyMountWrapper";
import { PageWrapper } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/shared/wrapper";
import { SsrChartsService } from "@/app/(private)/equipment/_core/charts.service";
import { SsrEquipmentService } from "@/app/(private)/equipment/_core/service.ssr";
import { AirChart } from "../charts/airChart";
import { ElectricalChart } from "../charts/electrical";
import { VaporChart } from "../charts/vaporChart";

type PackagedDetailsPageProps = {
  equipmentId: string;
  equipmentProfile?: xEquipmentProfiles.EquipmentProfile;
};

export default async function PackagedDetailsPage({
  equipmentId,
}: PackagedDetailsPageProps) {
  const measures = await SsrChartsService.getChartMeasures<true>({
    sorted: true,
  });

  const equipment = await SsrEquipmentService.getEquipmentById(equipmentId);
  const equipmentProfile = equipment.profile;
  const equipmentName =
    equipmentProfile?.data?.equipmentInfo?.System?.Name ?? "";
  const timezone = tz_lookup(
    equipment.building.latitude,
    equipment.building.longitude,
  );

  return (
    <PageWrapper>
      <LazyMountWrapper>
        <VaporChart
          buildingTimezone={timezone}
          measures={measures}
          equipmentProfile={equipmentProfile}
          buildingId={equipment.building.id}
          buildingName={equipment.building.name}
          equipmentName={equipmentName}
        />
      </LazyMountWrapper>
      <LazyMountWrapper>
        <AirChart
          buildingTimezone={timezone}
          measures={measures}
          buildingId={equipment.building.id}
          buildingName={equipment.building.name}
          equipmentName={equipmentName}
        />
      </LazyMountWrapper>
      <LazyMountWrapper>
        <ElectricalChart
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
