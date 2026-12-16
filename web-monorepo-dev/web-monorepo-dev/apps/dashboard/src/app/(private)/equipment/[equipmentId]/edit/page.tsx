"use server";

import { EquipmentType } from "@nclarityai/contracts";
import { Hydrate, dehydrate } from "@tanstack/react-query";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { PackagedProfile } from "@/app/(private)/equipment/[equipmentId]/edit/_core/components/packaged";
import { SsrEquipmentService } from "@/app/(private)/equipment/_core/service.ssr";
import getQueryClient from "@/app/getQueryClient";
import { equipmentKeys, pulsesKeys } from "@/core/factories/queryKeys.factory";
import { GetEquipmentResponseData } from "../../_core/service.client";
import { ChillerEquipmentFormProvider } from "./_core/components/chillerEquipment/chillerEquipmentFormProvider";
import { ChillerEquipmentInfo } from "./_core/components/chillerEquipment/equipmentInfo";

export default async function EquipmentEditPage(props: {
  params: { equipmentId: string };
  searchParams: { kind: string; equipmentProfileId: string };
}) {
  const queryClient = getQueryClient();
  const { params } = props;

  await queryClient.prefetchQuery({
    queryKey: [...equipmentKeys.detail(params.equipmentId)],
    queryFn: () => SsrEquipmentService.getEquipmentById(params.equipmentId),
  });

  await queryClient.prefetchQuery({
    queryKey: pulsesKeys.config(props.searchParams.equipmentProfileId),
    queryFn: () =>
      SsrEquipmentService.getEquipmentProfileById(
        props.searchParams.equipmentProfileId,
      ),
  });

  await queryClient.prefetchQuery({
    queryKey: ["equipmentSchedules", params.equipmentId],
    queryFn: () => SsrEquipmentService.getEquipmentSchedule(params.equipmentId),
  });

  await queryClient.prefetchQuery({
    queryKey: integrationsKeys.thermostats(params.equipmentId),
    queryFn: () =>
      SsrEquipmentService.getThermostatByEquipmentId({
        equipmentId: params.equipmentId,
      }),
  });

  await queryClient.prefetchQuery({
    queryKey: integrationsKeys.thermostatSchedule(params.equipmentId),
    queryFn: () =>
      SsrEquipmentService.getThermostatsSchedule(params.equipmentId),
  });

  const equipment = await queryClient.getQueryData<GetEquipmentResponseData>(
    equipmentKeys.detail(params.equipmentId),
  );

  const dehydratedState = dehydrate(queryClient);

  if (equipment?.type === EquipmentType.Chiller) {
    return (
      <Hydrate state={dehydratedState}>
        <ChillerEquipmentFormProvider>
          <ChillerEquipmentInfo buildingId={equipment?.buildingId || ""} />
        </ChillerEquipmentFormProvider>
      </Hydrate>
    );
  }

  return (
    <Hydrate state={dehydratedState}>
      <PackagedProfile buildingId={equipment?.buildingId || ""} />
    </Hydrate>
  );
}
