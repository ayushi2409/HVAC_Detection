"use client";

import { AcUnitIcon } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { ChevronDownIcon } from "@heroicons/react/24/solid";
import { Equipment } from "@nclarityai/contracts";
import clsx from "classnames";
import { Fragment, useEffect, useState } from "react";

import {
  VpmType,
  initializeInspectedEquipmentStore,
  setInspectedEquipmentId,
  useInspectedEquipmentStore,
} from "@/app/(private)/virtual-pm/_core/store/inspected-equipment";
import { useSidebarState } from "@/app/(private)/virtual-pm/_core/store/use-sidebar-state";
import { getEquipmentDisplayName } from "@/core/helpers/getEquipmentDisplayName";
import { DiscardChangesDialog } from "./discard-changes-dialog";
import { VpmUnitDetailsPopover } from "./vpm-unit-details-popover";

export function VirtualPmEquipmentNavigator(props: {
  equipment: Equipment[] | undefined;
}) {
  const { equipment } = props;
  const [isOpen, setIsOpen] = useState(false);
  const [pendingSwitch, setPendingSwitch] = useState<{
    index: number;
    id: string;
  } | null>(null);

  const inspectedEquipmentId = useInspectedEquipmentStore(
    (s) => s.inspectedEquipmentId,
  );
  const isRepairFormView = useSidebarState(
    (s) => s.repairsView === "create-repair" || s.repairsView === "create-task",
  );
  const isRepairFormDirty = useSidebarState((s) => s.isRepairFormDirty);
  const backToList = useSidebarState((s) => s.backToList);

  useEffect(() => {
    if (equipment?.length) {
      initializeInspectedEquipmentStore({
        currentInspectedIndex: 0,
        inspectedEquipmentId: equipment[0].id,
        snapShotPeriod: "DAILY",
        selectedSnapshot: -1,
        snapshotsForExport: [],
        vpmType: VpmType.Cooling,
      });
    }
  }, [equipment]);

  if (!equipment) {
    return null;
  }

  const currentEquipment =
    equipment.find((e) => e.id === inspectedEquipmentId) ?? equipment[0];
  const equipmentName = currentEquipment
    ? getEquipmentDisplayName(currentEquipment)
    : "";

  function handleEquipmentClick(i: number, id: string) {
    if (id === currentEquipment?.id) {
      return;
    }

    if (isRepairFormView && isRepairFormDirty) {
      requestAnimationFrame(() => setPendingSwitch({ index: i, id }));

      return;
    }

    setInspectedEquipmentId(i, id);
  }

  function handleConfirmSwitch() {
    if (pendingSwitch) {
      setInspectedEquipmentId(pendingSwitch.index, pendingSwitch.id);
      // Discard-and-switch always exits the in-progress form back to the
      // repair list. Keeping the form mounted after the user opted to discard
      // would leave it bound to the old equipment, which is the very state
      // this confirmation is designed to avoid.
      backToList();
    }

    setPendingSwitch(null);
  }

  function handleCancelSwitch() {
    setPendingSwitch(null);
  }

  return (
    <Fragment>
      <DropdownMenu onOpenChange={setIsOpen}>
        <DropdownMenuTrigger className="w-full min-w-0 border-none bg-transparent p-0 shadow-none outline-none selection:border-none selection:bg-none focus:outline-none">
          <div className="flex h-10 w-full flex-row items-center justify-between rounded-md border-2 border-solid border-gray-200 bg-white px-4 transition-all duration-300 ease-in-out hover:border-gray-300 hover:bg-gray-50/50">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <AcUnitIcon className="h-6 w-6 shrink-0 text-gray-900" />
              <p className="m-0 truncate p-0 text-base font-bold text-gray-900">
                {equipmentName}
              </p>
            </div>

            <div className="flex shrink-0 items-center">
              <VpmUnitDetailsPopover equipment={currentEquipment} />
              <ChevronDownIcon
                className={clsx(
                  "ml-1 h-5 w-5 text-gray-900 transition-transform duration-300 ease-in-out",
                  {
                    "rotate-180": isOpen,
                  },
                )}
              />
            </div>
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="w-[var(--radix-dropdown-menu-trigger-width)] origin-top-left overflow-hidden rounded-md border border-gray-200 bg-white p-1 shadow-lg ring-1 ring-black ring-opacity-5"
        >
          {equipment.map((item, i) => (
            <DropdownMenuItem
              key={item.id}
              className={clsx("cursor-pointer", {
                "bg-gray-50 font-semibold": item.id === currentEquipment?.id,
              })}
              onClick={() => handleEquipmentClick(i, item.id)}
            >
              {getEquipmentDisplayName(item)}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <DiscardChangesDialog
        open={pendingSwitch !== null}
        onCancel={handleCancelSwitch}
        onConfirm={handleConfirmSwitch}
      />
    </Fragment>
  );
}
