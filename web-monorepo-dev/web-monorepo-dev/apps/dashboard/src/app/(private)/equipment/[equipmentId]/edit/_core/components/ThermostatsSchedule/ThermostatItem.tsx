import { Checkbox } from "@nclarity/ui";
import { Building } from "@nclarityai/contracts";
import clsx from "classnames";
import React from "react";

import { PelicanThermostat } from "@/app/(private)/account/_core/services";

export function ThermostatItem({
  thermostat,
  selectedSerialNos,
  building,
  setSelectedSerialNos,
}: {
  thermostat: PelicanThermostat;
  selectedSerialNos: string[];
  building: Building;
  setSelectedSerialNos: React.Dispatch<React.SetStateAction<string[]>>;
}) {
  const isChecked = selectedSerialNos.includes(thermostat.serialNo);

  const toggle = () => {
    setSelectedSerialNos((prev) =>
      prev.includes(thermostat.serialNo) ? [] : [thermostat.serialNo],
    );
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={clsx(
        "hover:bg-brand-50/10 hover:border-brand-400 flex cursor-pointer gap-4",
        "rounded-xl border-2 border-solid border-gray-200 p-4 transition-all duration-200",
      )}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") toggle();
      }}
    >
      <Checkbox
        isCircle
        checked={isChecked}
        className="h-8 w-8"
        onCheckedChange={toggle}
        onClick={(e) => e.stopPropagation()}
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <h3 className="m-0 text-xl font-bold text-gray-900">
            {thermostat.name}
          </h3>
          <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
            Online
          </span>
        </div>

        <p className="m-0 text-sm text-gray-600">
          {building.name} - {thermostat.name}
        </p>
        <p className="m-0 text-xs text-gray-400">ID: {thermostat.serialNo}</p>
      </div>
    </div>
  );
}
