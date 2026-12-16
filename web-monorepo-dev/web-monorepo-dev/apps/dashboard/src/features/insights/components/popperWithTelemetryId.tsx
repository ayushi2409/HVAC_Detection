import {
  IconButton,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@nclarity/ui";
import { Transition } from "@headlessui/react";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import { TSDB } from "@nclarityai/contracts";
import { useSearchParams } from "next/navigation";
import { Fragment, memo, useEffect, useRef, useState } from "react";

import { findRelevantData } from "@/app/(private)/active-insights/_core/helpers/ruleInputValues";
import {
  findLabel,
  valueRenderer,
} from "@/app/(private)/active-insights/_core/helpers/telemetryLabels";
import { useBuildingTimezone } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useBuildingTimezone";
import { useGetTelemetryDetailsQuery } from "@/app/(private)/equipment/[equipmentId]/details/_core/queries";
import { getShortRuleDefinition } from "@/app/(private)/insights/_core/helpers/getRuleDefinition";
import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";
import useGetEquipmentProfileQuery from "@/core/queries/equipmentProfile.queries";
import { useGetRefrigerantQuery } from "@/core/queries/refrigerants.queries";
import type { AlertHistoryByAlertId } from "@/core/services/alerts.service";
import { getTripInstant } from "@/features/insights/helpers/tripInstant";

export const TelemetryIdPopper = memo(function TelemetryIdPopper(props: {
  alert: AlertHistoryByAlertId;
  lastRelapse?: TSDB.Alert;
}) {
  const { alert, lastRelapse } = props;
  const [open, setOpen] = useState(false);
  const searchParams = useSearchParams();
  const equipmentId = searchParams.get("equipmentId");
  const tripInstant = getTripInstant(lastRelapse ?? alert);
  const telemetryQuery = useGetTelemetryDetailsQuery({
    telemetryId: lastRelapse ? lastRelapse.telemetryId : alert.telemetryId,
    timeReference: tripInstant.toISO()!,
  });
  const equipment = useGetEquipmentByIdQuery(equipmentId!);

  const { buildingTimezone } = useBuildingTimezone({
    equipmentId: alert.equipmentId ?? equipmentId ?? undefined,
  });
  const equipmentProfileQuery = useGetEquipmentProfileQuery(
    equipment.data?.documentId as string,
  );
  const ruleSet = alert.rule;
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !scrollContainerRef.current) return;

    const handleWheel = (e: WheelEvent) => {
      if (!scrollContainerRef.current) return;

      const { scrollTop, scrollHeight, clientHeight } =
        scrollContainerRef.current;
      const isAtTop = scrollTop === 0;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight;
      const scrollingUp = e.deltaY < 0;
      const scrollingDown = e.deltaY > 0;

      if ((isAtTop && scrollingUp) || (isAtBottom && scrollingDown)) {
        e.preventDefault();
      }
    };

    const container = scrollContainerRef.current;

    container.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      container.removeEventListener("wheel", handleWheel);
    };
  }, [open]);

  const tripDate = tripInstant.toBuildingTime(buildingTimezone);

  let relevantData: Record<string, number | undefined> = {};
  const ruleData = new Set<string>();
  const renderedRules = new Set<string>();

  if (!telemetryQuery.data || !ruleSet) {
    return (
      <IconButton disabled variant="outlined">
        <InformationCircleIcon className="h-6 w-7 text-slate-400" />
      </IconButton>
    );
  }

  ruleSet?.sets?.forEach((set) => {
    set.groups?.forEach((group) => {
      const partialInput = findRelevantData(
        group.input,
        telemetryQuery.data!,
        equipmentProfileQuery.data!,
      );
      const partialConditionInput = findRelevantData(
        group.conditionInput,
        telemetryQuery.data!,
        equipmentProfileQuery.data!,
      );

      relevantData = {
        ...relevantData,
        ...partialInput,
        ...partialConditionInput,
      };
      ruleData.add(getShortRuleDefinition(group));

      ruleData.add(getShortRuleDefinition(group));

      if (group.input.transformer) {
        const transformerInput = findRelevantData(
          {
            label: group.input.transformerLabel,
            source: group.input.transformerSource,
          },
          telemetryQuery.data!,
          equipmentProfileQuery.data!,
        );

        relevantData = {
          ...relevantData,
          ...transformerInput,
        };
      }

      if (group.conditionInput.transformer) {
        const transformerConditionInput = findRelevantData(
          {
            label: group.conditionInput.transformerLabel,
            source: group.conditionInput.transformerSource,
          },
          telemetryQuery.data!,
          equipmentProfileQuery.data!,
        );

        relevantData = {
          ...relevantData,
          ...transformerConditionInput,
        };
      }
    });
  });

  if (telemetryQuery.isLoading || equipmentProfileQuery.isLoading) {
    return (
      <IconButton disabled variant="outlined">
        <InformationCircleIcon className="h-6 w-7 text-slate-400" />
      </IconButton>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <IconButton variant="outlined">
          <InformationCircleIcon className="h-6 w-7 text-slate-400" />
        </IconButton>
      </PopoverTrigger>
      <Transition
        as={Fragment}
        show={open}
        enter="transition duration-100 ease-out"
        enterFrom="transform scale-95 opacity-0"
        enterTo="transform scale-100 opacity-100"
        leave="transition duration-150 ease-in"
        leaveFrom="transform scale-100 opacity-100"
        leaveTo="transform scale-90 opacity-0"
      >
        <PopoverContent
          align="center"
          className="z-[1400] flex max-h-96 w-10/12 flex-col overflow-hidden border-solid border-gray-200 bg-white"
        >
          {lastRelapse ? (
            <p className="px-4 text-xs">
              This is the relevant data that was collected during the{" "}
              <b>latest</b> trip.
              <br />
              {tripDate}
            </p>
          ) : (
            <p className="px-4 text-xs">
              This is the relevant data that was collected during the{" "}
              <b>first</b> trip.
              <br />
              {tripDate}
            </p>
          )}
          <div className="flex min-h-0 flex-1 flex-col border-t border-gray-100">
            <dl className="divide-y divide-solid divide-gray-100">
              <div className="sticky top-0 z-10 grid grid-cols-3 items-center gap-2 bg-gray-50 px-4 py-2 text-center">
                <dd className="m-0 text-sm font-semibold text-gray-700" />
                <dt className="m-0 text-sm font-semibold text-gray-700">
                  Actual
                </dt>
                <dt className="m-0 text-sm font-semibold text-gray-700">
                  Rule
                </dt>
              </div>
              <div
                ref={scrollContainerRef}
                className="flex-1 touch-pan-y overflow-y-auto overscroll-contain"
                onWheel={(e) => e.stopPropagation()}
              >
                {Object.entries(relevantData).map(([label, value], index) => {
                  const rule = Array.from(ruleData)[index];
                  const showRule = !renderedRules.has(rule);

                  if (showRule) {
                    renderedRules.add(rule);
                  }

                  return (
                    <DlItem
                      key={`with_id_set_render_output_${index}_${label}_${value}`}
                      label={label}
                      value={value}
                      telemetry={telemetryQuery.data}
                      relevantData={relevantData}
                      rule={showRule ? rule : ""}
                    />
                  );
                })}
              </div>
            </dl>
          </div>
        </PopoverContent>
      </Transition>
    </Popover>
  );
});

function DlItem(props: {
  label: string;
  value: number | undefined;
  telemetry?: TSDB.QlTelemetryRecord;
  relevantData: Record<string, number | undefined>;
  rule: string;
}) {
  const { relevantData, telemetry, label, value, rule } = props;

  const dlItemMapper = {
    deltaT: DeltaValuesDlItem,
    deltaH: DeltaValuesDlItem,
    SLCSuperHeat: DeltaSuperheatDlItem,
    LLCSubCooling: DeltaSuperheatDlItem,
    refrigerantType: TelemetryRefrigerantDlItem,
    default: AllOtherValuesDlItem,
  };
  const key = label.split("-")[0];

  const Component =
    dlItemMapper[key as keyof typeof dlItemMapper] ?? AllOtherValuesDlItem;

  return (
    <Component
      label={label}
      value={value}
      telemetry={telemetry}
      relevantData={relevantData}
      rule={rule}
    />
  );
}

function TelemetryRefrigerantDlItem(props: {
  relevantData: Record<string, number | undefined>;
  label: string;
  rule: string;
}) {
  const { relevantData, label, rule } = props;
  const refrigerantQuery = useGetRefrigerantQuery(
    relevantData.refrigerantType ?? 22,
    {
      enabled: !!relevantData.refrigerantType,
    },
  );

  if (label !== "refrigerantType") {
    return null;
  }

  return (
    <div className="grid grid-cols-3 items-center gap-2 px-4 py-2 text-center">
      <dd className="m-0 text-sm font-medium">Refrigerant</dd>
      <dt className="m-0 text-sm font-normal">{refrigerantQuery.data?.name}</dt>
      <dt className="m-0 text-sm font-normal">{rule}</dt>
    </div>
  );
}

function DeltaSuperheatDlItem(props: {
  telemetry?: TSDB.QlTelemetryRecord;
  label: string;
  rule: string;
}) {
  const { telemetry, label, rule } = props;

  if (!telemetry) {
    return null;
  }

  const value = telemetry[label as keyof TSDB.QlTelemetryRecord] as number;

  return (
    <div className="grid grid-cols-3 items-center gap-2 px-4 py-2 text-center">
      <dd className="m-0 text-sm font-medium">{findLabel(label)}</dd>
      <dt className="m-0 text-sm font-normal">{value.toLocaleString()}</dt>
      <dt className="m-0 text-sm font-normal">{rule}</dt>
    </div>
  );
}

function DeltaValuesDlItem(props: {
  telemetry?: TSDB.QlTelemetryRecord;
  label: string;
  rule: string;
}) {
  const { telemetry, label, rule } = props;
  const valueInCelsius = telemetry?.[
    label as keyof TSDB.QlTelemetryRecord
  ] as number;
  const valueInFahrenheit = telemetry?.[
    `${label}f` as keyof TSDB.QlTelemetryRecord
  ] as number;
  const value = valueInFahrenheit ?? valueInCelsius;
  const deltaLabels = ["deltaT", "deltaH"];

  if (!deltaLabels.includes(label)) {
    return null;
  }

  return (
    <div className="grid grid-cols-3 items-center gap-2 px-4 py-2 text-center">
      <dd className="m-0 text-sm font-medium">{findLabel(label)}</dd>
      <dt className="m-0 text-sm font-normal">{value.toLocaleString()}</dt>
      <dt className="m-0 text-sm font-normal">{rule}</dt>
    </div>
  );
}

function AllOtherValuesDlItem(props: {
  label: string;
  value: number | undefined;
  rule: string;
}) {
  const { label, value, rule } = props;

  return (
    <div className="grid grid-cols-3 items-center gap-2 px-4 py-2 text-center">
      <dd className="m-0 text-sm font-medium">{findLabel(label)}</dd>
      <dt className="m-0 text-sm font-normal">{valueRenderer(value)}</dt>
      <dt className="m-0 text-sm font-normal">{rule}</dt>
    </div>
  );
}
