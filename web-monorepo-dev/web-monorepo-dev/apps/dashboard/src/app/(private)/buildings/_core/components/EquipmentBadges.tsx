"use client";

import { severityConditionMap } from "@nclarity/shared";
import { BadgeButton, Tooltip } from "@nclarity/ui";
import { RuleBasedCondition, xEquipmentProfiles } from "@nclarityai/contracts";
import { useRouter } from "next/navigation";

import type { BuildingsWithCustomers } from "@/app/(private)/buildings/_core/client";

export type EquipmentBadgesProps = {
  equipment: BuildingsWithCustomers["equipment"] | undefined | null;
};

export default function EquipmentBadges({ equipment }: EquipmentBadgesProps) {
  const router = useRouter();

  if (!equipment || equipment.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center">
      {equipment.map((eq) => {
        if (eq.equipmentProfile?.isDefault) return null;
        if (!eq.equipmentProfile) return null;

        const systemName = (
          eq.equipmentProfile.data?.equipmentInfo
            ?.System as unknown as xEquipmentProfiles.PackageSystemsEquipmentInfoSystem
        )?.Name;

        return (
          <Tooltip key={eq.id} title={systemName ?? ""}>
            <BadgeButton
              truncate
              className="mb-1 mr-1 last-of-type:mr-0"
              color={
                severityConditionMap[
                  eq.statusRecord.condition as RuleBasedCondition
                ]
              }
              onClick={() => {
                router.push(
                  `/equipment/${eq.id}/details?equipmentProfileId=${eq.documentId}`,
                );
              }}
            >
              {systemName}
            </BadgeButton>
          </Tooltip>
        );
      })}
    </div>
  );
}
