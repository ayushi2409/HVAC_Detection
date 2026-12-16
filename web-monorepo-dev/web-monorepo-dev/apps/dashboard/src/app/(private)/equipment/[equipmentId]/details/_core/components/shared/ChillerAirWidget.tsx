import { telemetryMath } from "@nclarity/shared";
import {
  CoolingIcon,
  NoCallIcon,
  PumpCommandAndCoolingIcon,
  PumpCommandIcon,
} from "@nclarity/ui";

import { SsrTelemetryService } from "@/app/(private)/equipment/_core/service.ssr";
import { getAirSideCallStatusQuery } from "../../influxQueries";

export async function ChillerAirWidget(props: { deviceId: string }) {
  const fluxQuery = getAirSideCallStatusQuery({
    equipmentId: props?.deviceId,
  });
  const telemetryData = await SsrTelemetryService.getTelemetryWithQuery(
    fluxQuery,
  );

  const telemetryRecord = telemetryData[0] ?? {};
  const isCooling = telemetryRecord.ty;
  const isPumpCommand = telemetryRecord.pc;
  let StatusImg;

  if (isCooling && isPumpCommand) {
    StatusImg = PumpCommandAndCoolingIcon;
  } else if (isCooling) {
    StatusImg = CoolingIcon;
  } else if (isPumpCommand) {
    StatusImg = PumpCommandIcon;
  } else {
    StatusImg = NoCallIcon;
  }

  const wstInF = telemetryRecord.wst
    ? telemetryMath
        .unit(telemetryRecord.wst as number, "degC")
        .toNumber("degF")
        .toFixed(0)
    : null;
  const wrtInF = telemetryRecord.wrt
    ? telemetryMath
        .unit(telemetryRecord.wrt as number, "degC")
        .toNumber("degF")
        .toFixed(0)
    : null;

  let callStatusText;

  if (isCooling && isPumpCommand) {
    callStatusText = "Cooling/ Pump On";
  } else if (isCooling) {
    callStatusText = "Cooling";
  } else if (isPumpCommand) {
    callStatusText = "Pump On";
  } else {
    callStatusText = "No Call";
  }

  let callStatusColor;

  if (isCooling && isPumpCommand) {
    callStatusColor = "text-coolingChiller";
  } else if (isCooling) {
    callStatusColor = "text-coolingChiller";
  } else if (isPumpCommand) {
    callStatusColor = "text-pumpCommandChiller";
  } else {
    callStatusColor = "text-noCallChiller";
  }

  return (
    <div className="flex flex-col items-center space-y-4 p-2">
      <h6 className="m-0 text-center text-base font-semibold">Call status</h6>
      <h4 className={`m-0 text-2xl ${callStatusColor}`}>{callStatusText}</h4>
      <div>
        <StatusImg />
      </div>
      <div className="w-full space-y-1 text-sm">
        <div className="flex justify-evenly text-sm" role="group">
          <p className="m-0.5">Supply Water</p>
          <p className="m-0.5 font-semibold text-cyan-600">{wstInF ?? "-"}°F</p>
        </div>
        <div className="flex justify-evenly text-sm" role="group">
          <p className="m-0.5">Return Water</p>
          <p className="m-0.5 font-semibold text-cyan-600">{wrtInF ?? "-"}°F</p>
        </div>
      </div>
    </div>
  );
}
