import { Button } from "@nclarity/ui";
import { EquipmentType } from "@nclarityai/contracts";
import { Fragment } from "react";

import { CircuitSelector } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/gauges/circuitSelect";
import { SystemProfileCard } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/gauges/systemProfileCard";
import { getLastCallDataFluxQuery } from "@/app/(private)/equipment/[equipmentId]/details/_core/influxQueries";
import { LiquidLineGaugeServer } from "@/app/(private)/equipment/[equipmentId]/details/_core/server/gauges/liquidLine";
import { SuctionLineGaugeServer } from "@/app/(private)/equipment/[equipmentId]/details/_core/server/gauges/suctionLine";
import { SsrEquipmentProfileService } from "@/app/(private)/equipment/[equipmentId]/edit/_core/services/server";
import {
  SsrEquipmentService,
  SsrTelemetryService,
} from "@/app/(private)/equipment/_core/service.ssr";
import { ChillerAirWidget } from "../_core/components/shared/ChillerAirWidget";
import { AirSideGaugeServer } from "../_core/server/gauges/airSideGauge";

export default async function EquipmentDetailCardsSlot(props: {
  params: {
    equipmentId: string;
  };
}) {
  const { params } = props;

  const equipment = await SsrEquipmentService.getEquipmentById(
    params.equipmentId,
  );
  const equipmentProfile = await SsrEquipmentProfileService.getEquipmentProfile(
    equipment.documentId,
  );
  const systemProfile = equipmentProfile?.systemProfile;
  const isChiller = equipmentProfile?.data?.equipmentInfo?.kind === "Chiller";
  const circuitCount = isChiller
    ? systemProfile?.numberOfRefrigerantCircuits
    : systemProfile?.compressorCount;
  const fluxQuery = getLastCallDataFluxQuery({
    equipmentId: params.equipmentId,
  });
  const lastCallData = await SsrTelemetryService.getTelemetryWithQuery(
    fluxQuery,
  );

  return (
    <Fragment>
      <SystemProfileCard
        equipmentId={params.equipmentId}
        equipmentProfile={equipmentProfile || {}}
      />
      <div className="col-span-8 flex w-full flex-row gap-4">
        <div className="relative flex-1 rounded-md bg-white py-2 shadow-md">
          <div className="absolute left-0 right-0 top-2 z-30 flex justify-center">
            <CircuitSelector circuitCount={circuitCount as number} />
          </div>
          <div className="z-0 flex items-center justify-around gap-4">
            <SuctionLineGaugeServer
              deviceId={params.equipmentId}
              refrigerantId={systemProfile?.refrigerantId ?? 22}
            />
            <LiquidLineGaugeServer
              deviceId={params.equipmentId}
              refrigerantId={systemProfile?.refrigerantId ?? 22}
            />
          </div>
        </div>
        <div className="flex w-2/5 flex-col items-center justify-center rounded-md bg-white py-4 shadow-md">
          <div className="z-0 flex w-full items-center justify-center">
            {equipment.type === EquipmentType.Chiller ? (
              <ChillerAirWidget deviceId={equipment.id} />
            ) : (
              <AirSideGaugeServer deviceId={equipment.id} />
            )}
          </div>
        </div>
      </div>
      <div className="col-span-12 flex items-center justify-end">
        {!lastCallData.length ? (
          <Fragment>
            <p className="mr-4">
              Seeing live data, no last call data available.
            </p>
            <Button disabled type="button">
              See Last Call Data
            </Button>
          </Fragment>
        ) : null}
        {lastCallData.length ? (
          <Fragment>
            <p className="mr-4">Seeing last call data.</p>
            <Button disabled type="button">
              See Live Data
            </Button>
          </Fragment>
        ) : null}
      </div>
    </Fragment>
  );
}
