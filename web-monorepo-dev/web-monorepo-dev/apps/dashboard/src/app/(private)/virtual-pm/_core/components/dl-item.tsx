import { convertValue } from "@nclarity/shared";
import { Button, TextButton, TextField, toast } from "@nclarity/ui";
import { FlagIcon } from "@heroicons/react/24/solid";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import clsx from "classnames";
import { unit } from "mathjs";
import { Fragment, useState } from "react";

import { ChartMeasuresResponse } from "@/app/(private)/equipment/[equipmentId]/details/_core/service";
import { VirtualPMQueryKeys } from "@/app/(private)/virtual-pm/_core/queries/queryKeys";
import { VirtualPMService } from "@/app/(private)/virtual-pm/_core/services/client";
import { useSelectedSnapshotId } from "@/app/(private)/virtual-pm/_core/store/selected-snapshot";
import { getTelemetryKeyFullLabel } from "@/core/helpers/getTelemetryKeyFullLabel";

type IProps = {
  value?: number | string;
  // eslint-disable-next-line react/no-unused-prop-types
  variable: string;
  // eslint-disable-next-line react/no-unused-prop-types
  measures: ChartMeasuresResponse;
  measureKey: string;
  canFlag?: boolean;
  note?: string;
};

const units = {
  temperature: "°F",
  pressure: "psi",
  Ratio: "%",
};

export const getConvertedReading = (
  key: string,
  measures: ChartMeasuresResponse,
  value?: number | string,
) => {
  const foundKey = measures.find((i) => i.key == key);

  if (foundKey) {
    if (foundKey?.convert && foundKey.unitType === "temperature" && value) {
      const converted = convertValue(value as number, foundKey, key).toFixed(0);

      return `${converted} ${
        units[foundKey?.unitType as keyof typeof units] ?? ""
      }`;
    }

    if (
      foundKey.unitType === "percentage" &&
      value !== undefined &&
      value !== null
    ) {
      return `${unit(`${value}`).format({
        precision: 0,
        notation: "fixed",
      })} %`;
    }

    if (foundKey.unitType === "Volts" && value) {
      return `${unit(`${value}`).format({
        precision: 0,
        notation: "fixed",
      })}v`;
    }

    if (foundKey.unitType === "Amps" && value) {
      return `${unit(`${value}`).format({
        precision: 1,
        notation: "fixed",
      })}a`;
    }

    if (foundKey.unitType === "pressure" && value) {
      return `${unit(`${value}`).format({
        precision: 1,
        notation: "fixed",
      })} psi`;
    }

    if (foundKey.unitType === "Watts" && value) {
      return `${(Number(value) / 1000).toFixed(1)} kW`;
    }

    if (
      foundKey.unitType === "Ratio" &&
      value !== undefined &&
      value !== null
    ) {
      return `${unit(`${Number(value) * 100}`).format({
        precision: 0,
        notation: "fixed",
      })} %`;
    }
  }

  if (!value) {
    return "-";
  }

  return `${value ?? "-"} ${
    units[foundKey?.unitType as keyof typeof units] ?? ""
  }`;
};

const textOverrides = {
  SLCSuperHeat: "Superheat",
  LLCSubCooling: "Subcooling",
  watts: "Kilowatts",
};

export function VariableItem({
  variable,
  measures,
  value,
  measureKey,
  canFlag = true,
  note,
}: IProps) {
  const snapshotId = useSelectedSnapshotId();
  const flagsQuery = useQuery({
    queryKey: VirtualPMQueryKeys.vpmFlags(snapshotId),
    queryFn: () => VirtualPMService.getFlags(snapshotId!),
    enabled: !!snapshotId,
  });

  const foundKey = measures.find((i) => i.key === measureKey.split("-")[0]);
  const flag = flagsQuery.data?.find((f) => f.variableName === measureKey);
  const isFlagged = !!flag;
  const [isHovered, setIsHovered] = useState(false);
  const [isFlagging, setIsFlagging] = useState(false);

  let borderBgClasses: string;

  if (isFlagging && isFlagged) {
    borderBgClasses = "border-solid border-l-red-500 bg-red-50";
  } else if (isFlagging) {
    borderBgClasses = "border-solid border-l-brand-400 bg-brand-50/35";
  } else if (isFlagged) {
    borderBgClasses =
      "hover:border-solid hover:border-l-red-500 hover:bg-red-50";
  } else {
    borderBgClasses =
      "hover:border-solid hover:border-l-brand-400 hover:bg-brand-50/35";
  }

  return (
    <div
      className={clsx(
        "group flex flex-wrap items-center justify-between py-1.5",
        "border-l-4 border-transparent px-4 transition-all duration-200 ease-in-out",
        borderBgClasses,
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <dt
        className={clsx("text-sm font-normal", {
          "text-red-500": isFlagged,
          "text-gray-600": !isFlagged,
        })}
      >
        {textOverrides[variable.split("-")[0] as keyof typeof textOverrides] ??
          foundKey?.text ??
          getTelemetryKeyFullLabel(measureKey) ??
          measureKey}
      </dt>
      {canFlag ? (
        <DdItem
          isFlagged={isFlagged}
          telemetryMeasureKey={measureKey}
          value={getConvertedReading(variable, measures, value)}
          flagId={flag?.id}
          isHovered={isHovered}
          reason={flag?.reason}
          isFlagging={isFlagging}
          setIsFlagging={setIsFlagging}
        />
      ) : (
        <div className="flex items-center gap-2">
          <dd
            className={clsx("text-sm font-medium", {
              "text-red-500": isFlagged,
              "text-gray-950": !isFlagged,
            })}
          >
            {getConvertedReading(variable, measures, value)}
          </dd>
          {note ? (
            <span className="text-xs font-normal italic text-gray-400">
              {note}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}

function DdItem(props: {
  value: string;
  unit?: string;
  telemetryMeasureKey: string;
  isFlagged: boolean;
  flagId?: string;
  isHovered?: boolean;
  reason?: string;
  isFlagging: boolean;
  setIsFlagging: (value: boolean) => void;
}) {
  const {
    value,
    unit,
    telemetryMeasureKey,
    isFlagged,
    flagId = "",
    isHovered,
    reason,
    isFlagging,
    setIsFlagging,
  } = props;
  const snapshotId = useSelectedSnapshotId();
  const queryClient = useQueryClient();
  const [flagReason, setFlagReason] = useState(reason);

  const flaggingMutation = useMutation({
    mutationKey: ["flagValue"],
    mutationFn: VirtualPMService.flagValue,
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.vpmFlags(snapshotId),
      });
    },
    onSuccess: () => {
      toast.success("Value flagged successfully");
    },
    onError: () => {
      toast.error("Unable to flag value, please try again");
    },
  });

  const unflaggingMutation = useMutation({
    mutationKey: ["unflagValue"],
    mutationFn: VirtualPMService.unflagValue,
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.vpmFlags(snapshotId),
      });
    },
    onSuccess: () => {
      toast.success("Value unflagged successfully");
    },
    onError: () => {
      toast.error("Unable to unflag value, please try again");
    },
  });

  const updateFlagMutation = useMutation({
    mutationKey: ["updateFlag"],
    mutationFn: VirtualPMService.updateFlag,
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: VirtualPMQueryKeys.vpmFlags(snapshotId),
      });
    },
    onSuccess: () => {
      toast.success("Flag updated successfully");
    },
    onError: () => {
      toast.error("Unable to update flag, please try again");
    },
  });

  const handleButtonClick = () => {
    setFlagReason("");
    setIsFlagging(true);
  };

  const handleSaveFlag = () => {
    if (!snapshotId) return;

    if (flagId) {
      updateFlagMutation.mutate({ flagId, reason: flagReason });
    } else {
      flaggingMutation.mutate({
        vpmSnapshotId: snapshotId,
        variableName: telemetryMeasureKey,
        ...(flagReason ? { reason: flagReason } : {}),
      });
    }

    setIsFlagging(false);
    setFlagReason("");
  };

  const handleUnflagButtonClick = () => {
    if (!snapshotId) {
      return;
    }

    unflaggingMutation.mutate({
      flagId: flagId as string,
    });
  };

  return (
    <Fragment>
      <div className="flex items-center gap-3">
        {!isFlagged && !isFlagging ? (
          <Button
            type="button"
            variant="outlined"
            className="flex h-6 cursor-pointer items-center gap-1.5 rounded-md border border-solid border-gray-400/70 bg-transparent px-2 text-xs font-medium text-gray-700 opacity-0 transition-opacity hover:bg-white/50 group-hover:opacity-100"
            onClick={handleButtonClick}
          >
            <FlagIcon className="h-3.5 w-3.5 text-gray-500" />
            <span>Flag Value</span>
          </Button>
        ) : null}
        {isFlagged ? <FlagIcon className="h-5 w-5 text-red-500" /> : null}
        <dd
          className={clsx("text-sm font-bold", {
            "text-red-500": isFlagged,
            "text-gray-900": !isFlagged,
          })}
        >
          {value}
          {unit ? ` ${unit}` : ""}
        </dd>
      </div>

      {isFlagging ? (
        <div className="mt-2 flex w-full basis-full items-center gap-3">
          <TextField
            type="text"
            placeholder="Describe reason for flag"
            className="mb-0 mt-0 pt-0"
            inputClassName="h-8 w-[250px] bg-white"
            fieldSize="small"
            value={flagReason}
            onChange={(e) => setFlagReason(e.target.value)}
          />
          <TextButton
            type="button"
            variant="outlined"
            size="small"
            className="text-gray-700 hover:text-gray-900"
            onClick={() => {
              setIsFlagging(false);
              setFlagReason(reason ?? "");
            }}
          >
            Cancel
          </TextButton>
          <Button type="button" size="small" onClick={handleSaveFlag}>
            Save Flag
          </Button>
        </div>
      ) : null}

      {isFlagged && !isFlagging ? (
        <div
          className={clsx(
            "grid w-full basis-full overflow-hidden transition-all duration-200 ease-in-out",
            isHovered
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="flex items-center justify-between gap-3 overflow-hidden pt-2">
            <span className="text-sm text-gray-900">{reason || "-"}</span>
            <div className="flex items-center gap-3">
              <TextButton
                type="button"
                variant="outlined"
                size="small"
                className="text-gray-700 hover:text-gray-900"
                onClick={handleUnflagButtonClick}
              >
                Remove
              </TextButton>
              <Button
                type="button"
                size="small"
                onClick={() => {
                  setFlagReason(reason ?? "");
                  setIsFlagging(true);
                }}
              >
                Edit
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </Fragment>
  );
}
