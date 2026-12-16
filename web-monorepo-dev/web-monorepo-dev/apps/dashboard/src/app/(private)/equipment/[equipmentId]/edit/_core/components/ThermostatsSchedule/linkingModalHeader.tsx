import { IconButton, TextField } from "@nclarity/ui";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  onClose: () => void;
};

export function ThermostatLinkingHeader({
  search,
  onSearchChange,
  onClose,
}: Props) {
  return (
    <div className="mx-6 mt-6 flex shrink-0 flex-col items-center justify-between border-b px-6 py-4">
      <div className="flex w-full flex-row justify-between">
        <h1 className="m-0 text-2xl font-bold text-gray-900">
          Link Pelican Thermostat
        </h1>

        <IconButton variant="outlined" onClick={onClose}>
          <XMarkIcon className="h-6 w-6" />
        </IconButton>
      </div>

      <TextField
        placeholder="Search thermostats by name or serial number..."
        value={search}
        className="w-full"
        icon={<MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>
  );
}
