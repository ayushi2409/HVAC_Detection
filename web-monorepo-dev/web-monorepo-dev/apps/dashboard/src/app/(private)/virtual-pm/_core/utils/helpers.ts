import { telemetryMath as math } from "@nclarity/shared";
import { DateTime } from "luxon";

import { GetEquipmentSnapshot } from "../services/client";
import { CircuitIndex } from "../types";

export const getCircuitDelta = (
  snapshotData: GetEquipmentSnapshot,
  index: CircuitIndex,
) => {
  const llpc = snapshotData?.telemetryData?.[`llpc-${index}`] as number;
  const spc = snapshotData?.telemetryData?.[`spc-${index}`] as number;

  if (!llpc || !spc) {
    return "-";
  }

  const value = math.chain(llpc).subtract(spc).abs();

  if (value.done() < 1) {
    return "-";
  }

  return `${value
    .format({
      notation: "fixed",
      precision: 0,
    })
    .done()} psi`;
};

export const getDateLabel = (date: Date) => {
  if (!date) return "--";

  return DateTime.fromJSDate(date as Date).toFormat("MM/dd/yyyy");
};

export const base64ToBlob = (base64: string, type: string) => {
  // Remove whitespace and potential data URI prefix
  const pureBase64 = base64.replace(/\s/g, "").split(",").pop() || "";
  const byteCharacters = atob(pureBase64);
  const byteNumbers = new Array(byteCharacters.length);

  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);

  return new Blob([byteArray], { type });
};

export const processPdfResponse = async (response: Response): Promise<Blob> => {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const result = await response.json();

    return base64ToBlob(result.data, "application/pdf");
  }

  const blob = await response.blob();
  const text = await blob.text();
  const trimmedText = text.trim().replace(/^"|"$/g, ""); // Remove potential surrounding quotes

  if (
    trimmedText.startsWith("JVBERi") ||
    trimmedText.includes("data:application/pdf;base64,")
  ) {
    return base64ToBlob(trimmedText, "application/pdf");
  }

  // If it's already binary but doesn't have the correct type, re-wrap it
  return new Blob([blob], { type: "application/pdf" });
};
