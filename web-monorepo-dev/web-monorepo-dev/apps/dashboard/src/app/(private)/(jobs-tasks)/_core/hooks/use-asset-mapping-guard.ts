"use client";

import { toast } from "@nclarity/ui";
import { HTTPError } from "ky";
import { useState } from "react";

import { IntegrationsService } from "@/app/(private)/account/_core/services";

const NOT_MAPPED_MESSAGE =
  "This equipment is not mapped to a BuildOps asset. Map it before creating a task.";

async function resolveBlockedMessage(error: unknown): Promise<string> {
  if (error instanceof HTTPError) {
    const body = await error.response.json().catch(() => null);

    if (body?.message) return body.message;
  }

  return NOT_MAPPED_MESSAGE;
}

export function useAssetMappingGuard() {
  const [isChecking, setIsChecking] = useState(false);

  const checkAndRun = async (equipmentId: string, onMapped: () => void) => {
    setIsChecking(true);

    try {
      const { mapped } = await IntegrationsService.checkEquipmentMapping(
        equipmentId,
      );

      if (mapped) {
        onMapped();
      } else {
        toast.error(NOT_MAPPED_MESSAGE);
      }
    } catch (error) {
      toast.error(await resolveBlockedMessage(error));
    } finally {
      setIsChecking(false);
    }
  };

  return { checkAndRun, isChecking };
}
