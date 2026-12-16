import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { Building } from "@nclarityai/contracts";

import { PelicanThermostat } from "@/app/(private)/account/_core/services";
import { ThermostatItem } from "./ThermostatItem";

type Props = {
  thermostats: PelicanThermostat[];
  search: string;
  building: Building;
  selectedSerialNos: string[];
  setSelectedSerialNos: React.Dispatch<React.SetStateAction<string[]>>;
};

export function ThermostatList({
  thermostats,
  search,
  building,
  selectedSerialNos,
  setSelectedSerialNos,
}: Props) {
  if (thermostats.length === 0 || !building) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500">
        <MagnifyingGlassIcon className="mb-2 h-10 w-10 text-gray-200" />
        <p>No thermostats found &quot;{search}&quot;</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {thermostats.map((thermostat) => (
        <ThermostatItem
          key={thermostat.serialNo}
          thermostat={thermostat}
          selectedSerialNos={selectedSerialNos}
          building={building}
          setSelectedSerialNos={setSelectedSerialNos}
        />
      ))}
    </div>
  );
}
