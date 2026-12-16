import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@nclarity/ui/accordion/components";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { TSDB, xEquipmentProfiles } from "@nclarityai/contracts";
import { useQuery } from "@tanstack/react-query";
import { Fragment } from "react";

import ChartsService from "@/app/(private)/equipment/[equipmentId]/details/_core/service";
import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";
import { useInspectedEquipmentStore } from "../store/inspected-equipment";
import { VariableItem, getConvertedReading } from "./dl-item";

type IProps = {
  telemetry: TSDB.TelemetryRecord;
};

export function SnapshotTelemetryDetails({ telemetry }: IProps) {
  const { inspectedEquipmentId } = useInspectedEquipmentStore();

  const equipmentQuery = useGetEquipmentByIdQuery(inspectedEquipmentId!, {
    enabled: !!inspectedEquipmentId,
  });

  const measuresListQuery = useQuery({
    queryKey: ["measures", inspectedEquipmentId],
    queryFn: () => ChartsService.getChartMeasures(),
    enabled: !!inspectedEquipmentId,
  });

  const measures = measuresListQuery?.data || [];

  const noOfCircuits =
    equipmentQuery?.data?.profile?.systemProfile?.compressorCount;

  const circuits = [...Array(noOfCircuits).keys()].map((i) => i + 1);
  const kind =
    equipmentQuery.data?.profile?.data.equipmentInfo?.kind ?? "Packaged";
  const nominalVoltage =
    kind === "Packaged"
      ? (
          equipmentQuery.data?.profile?.data
            ?.equipmentInfo as xEquipmentProfiles.PackagedEquipmentInfo
        )?.Condenser?.NominalVoltage
      : (
          equipmentQuery.data?.profile?.data
            ?.equipmentInfo as xEquipmentProfiles.ChillerEquipmentInfo
        )?.nominalVoltage;
  const phase =
    kind === "Packaged"
      ? (
          equipmentQuery.data?.profile?.data
            ?.equipmentInfo as xEquipmentProfiles.PackagedEquipmentInfo
        )?.Condenser?.Phase
      : (
          equipmentQuery.data?.profile?.data
            .equipmentInfo as xEquipmentProfiles.ChillerEquipmentInfo
        ).chillerPhase;

  const voltsSensorOptional =
    equipmentQuery.data?.profile?.voltsSensorOptional ?? false;
  const isThreePhase =
    phase === xEquipmentProfiles.EquipmentInfoCondenserPhase.ThreePhase;

  // voltsSensorOptional === true: the ingestion pipeline (Nexus VoltsReplacer)
  // already overwrites volts-1/2/3 with the system profile's nominal voltage
  // before it reaches TSDB, so any value we get here is profile-based, not a
  // live reading.
  // voltsSensorOptional === false: a real sensor is expected, but some devices
  // only wire a single voltage reference across all three legs. When a leg's
  // reading is missing in that case, we approximate it with the volts-1
  // (reference) reading instead of showing it blank.
  const getVoltageReading = (
    key: "volts-1" | "volts-2" | "volts-3",
  ): { value: number | undefined; isEstimated: boolean } => {
    const value = telemetry[key] as number | undefined;

    if (value !== undefined && value !== null && value !== 0) {
      return { value, isEstimated: voltsSensorOptional };
    }

    if (key !== "volts-1" && !voltsSensorOptional && isThreePhase) {
      const referenceVoltage = telemetry["volts-1"] as number | undefined;

      return {
        value: referenceVoltage,
        isEstimated:
          referenceVoltage !== undefined && referenceVoltage !== null,
      };
    }

    return { value, isEstimated: voltsSensorOptional };
  };

  return (
    <Accordion
      type="multiple"
      defaultValue={["air-side", "electrical", "circuit-1"]}
      className="w-full space-y-4"
    >
      <AccordionItem
        value="air-side"
        className="overflow-hidden rounded-xl border border-solid border-gray-200 bg-white shadow-sm"
      >
        <AccordionTrigger
          asChild
          className="group [&[data-state=open]>svg]:rotate-180"
        >
          <div className="flex w-full cursor-pointer items-center justify-between border-none p-6 text-lg font-bold text-gray-900 transition-all duration-300 ease-in-out hover:bg-gray-50/50 hover:no-underline">
            <span>Air Side</span>
            <ChevronDownIcon className="h-5 w-5 text-gray-500 transition-transform duration-300 ease-in-out" />
          </div>
        </AccordionTrigger>
        <AccordionContent className="pb-2">
          <dl className="mt-4 space-y-1">
            <VariableItem
              measures={measures}
              measureKey="oadb-1"
              variable="oadb-1"
              value={telemetry[`oadb-1`]}
            />
            <VariableItem
              measures={measures}
              measureKey="oarh-1"
              variable="oarh-1"
              value={telemetry[`oarh-1`]}
            />
            <VariableItem
              measures={measures}
              measureKey="rarh-1"
              variable="rarh-1"
              value={telemetry[`rarh-1`]}
            />
            <VariableItem
              measures={measures}
              measureKey="sadb-1"
              variable="sadb-1"
              value={telemetry[`sadb-1`]}
            />
            <VariableItem
              measures={measures}
              measureKey="sarh-1"
              variable="sarh-1"
              value={telemetry[`sarh-1`]}
            />
            <VariableItem
              measures={measures}
              measureKey="totalEstAirflow"
              variable="totalEstAirflow"
              value={telemetry[`totalEstAirflow`]}
            />
            <VariableItem
              measures={measures}
              measureKey="radb-1"
              variable="radb-1"
              value={telemetry[`radb-1`]}
            />
          </dl>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem
        value="electrical"
        className="overflow-hidden rounded-xl border border-solid border-gray-200 bg-white shadow-sm"
      >
        <AccordionTrigger
          asChild
          className="group [&[data-state=open]>svg]:rotate-180"
        >
          <div className="flex w-full cursor-pointer items-center justify-between border-none p-6 text-lg font-bold text-gray-900 transition-all duration-300 ease-in-out hover:bg-gray-50/50 hover:no-underline">
            <span>Electrical</span>
            <ChevronDownIcon className="h-5 w-5 text-gray-500 transition-transform duration-300 ease-in-out" />
          </div>
        </AccordionTrigger>
        <AccordionContent className="pb-2">
          <dl className="mt-4 space-y-1">
            <VariableItem
              measures={measures}
              measureKey="Nominal System Voltage"
              variable="Nominal System Voltage"
              value={nominalVoltage}
              canFlag={false}
            />
            <VariableItem
              measures={measures}
              measureKey="Phase"
              variable="Phase"
              value={phase}
              canFlag={false}
            />
            <VariableItem
              measures={measures}
              measureKey="L1"
              variable="L1"
              canFlag={false}
              note={
                getVoltageReading("volts-1").isEstimated
                  ? "Estimated"
                  : undefined
              }
              value={`${getConvertedReading(
                "volts",
                measures,
                getVoltageReading("volts-1").value,
              )} / ${getConvertedReading(
                "amps",
                measures,
                telemetry["amps-1"],
              )}`}
            />
            {isThreePhase ? (
              <Fragment>
                <VariableItem
                  measures={measures}
                  measureKey="L2"
                  variable="L2"
                  canFlag={false}
                  note={
                    getVoltageReading("volts-2").isEstimated
                      ? "Estimated"
                      : undefined
                  }
                  value={`${getConvertedReading(
                    "volts",
                    measures,
                    getVoltageReading("volts-2").value,
                  )} / ${getConvertedReading(
                    "amps",
                    measures,
                    telemetry["amps-2"],
                  )}`}
                />
                <VariableItem
                  measures={measures}
                  measureKey="L3"
                  variable="L3"
                  canFlag={false}
                  note={
                    getVoltageReading("volts-3").isEstimated
                      ? "Estimated"
                      : undefined
                  }
                  value={`${getConvertedReading(
                    "volts",
                    measures,
                    getVoltageReading("volts-3").value,
                  )} / ${getConvertedReading(
                    "amps",
                    measures,
                    telemetry["amps-3"],
                  )}`}
                />
              </Fragment>
            ) : null}
            <VariableItem
              measures={measures}
              measureKey="pf"
              variable="pf"
              value={telemetry[`pf`]}
            />
            <VariableItem
              measures={measures}
              measureKey="watts"
              variable="watts"
              value={telemetry[`watts`]}
            />
          </dl>
        </AccordionContent>
      </AccordionItem>

      {circuits.map((i) => (
        <AccordionItem
          key={i}
          value={`circuit-${i}`}
          className="overflow-hidden rounded-xl border border-solid border-gray-200 bg-white shadow-sm"
        >
          <AccordionTrigger
            asChild
            className="group [&[data-state=open]>svg]:rotate-180"
          >
            <div className="flex w-full cursor-pointer items-center justify-between border-none p-6 text-lg font-bold text-gray-900 transition-all duration-300 ease-in-out hover:bg-gray-50/50 hover:no-underline">
              <span>Circuit {i}</span>
              <ChevronDownIcon className="h-5 w-5 text-gray-500 transition-transform duration-300 ease-in-out" />
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-2">
            <dl className="space-y-1">
              <div className="bg-gray-100 px-6 py-2">
                <p className=" m-0 p-0 text-sm font-bold text-gray-900">
                  Temperature
                </p>
              </div>
              <VariableItem
                measures={measures}
                measureKey={`sltc-${i}`}
                variable="sltc"
                value={
                  telemetry[`sltc-${i}` as keyof TSDB.TelemetryRecord] as number
                }
              />
              <VariableItem
                measures={measures}
                measureKey={`SLCSatTemp-${i}`}
                variable="SLCSatTemp"
                value={
                  telemetry[
                    `SLCSatTemp-${i}` as keyof TSDB.TelemetryRecord
                  ] as number
                }
              />
              <VariableItem
                measures={measures}
                measureKey={`SLCSuperHeat-${i}`}
                variable="SLCSuperHeat"
                value={
                  telemetry[
                    `SLCSuperHeat-${i}` as keyof TSDB.TelemetryRecord
                  ] as number
                }
              />
              <VariableItem
                measures={measures}
                measureKey={`lltc-${i}`}
                variable="lltc"
                value={
                  telemetry[`lltc-${i}` as keyof TSDB.TelemetryRecord] as number
                }
              />
              <VariableItem
                measures={measures}
                measureKey={`LLCSatTemp-${i}`}
                variable="LLCSatTemp"
                value={
                  telemetry[
                    `LLCSatTemp-${i}` as keyof TSDB.TelemetryRecord
                  ] as number
                }
              />
              <VariableItem
                measures={measures}
                measureKey={`LLCSubCooling-${i}`}
                variable="LLCSubCooling"
                value={
                  telemetry[
                    `LLCSubCooling-${i}` as keyof TSDB.TelemetryRecord
                  ] as number
                }
              />

              <div className="bg-gray-100 px-6 py-2">
                <p className=" m-0 p-0 text-sm font-bold text-gray-900">
                  Pressures
                </p>
              </div>
              <VariableItem
                measures={measures}
                measureKey={`spc-${i}`}
                variable="spc"
                value={
                  telemetry[`spc-${i}` as keyof TSDB.TelemetryRecord] as number
                }
              />
              <VariableItem
                measures={measures}
                measureKey={`llpc-${i}`}
                variable="llpc"
                value={
                  telemetry[`llpc-${i}` as keyof TSDB.TelemetryRecord] as number
                }
              />
            </dl>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
