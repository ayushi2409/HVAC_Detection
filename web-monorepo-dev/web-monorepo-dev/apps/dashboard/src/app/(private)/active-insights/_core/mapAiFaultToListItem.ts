import { DateTime } from "luxon";

import { getBuildingTimezone } from "@/core/utils/timezone.utils";
import {
  InsightType,
  type ActiveInsightRow,
  type AiFault,
} from "./aiFaults.api";
import type { ActiveInsightListItem } from "./service.ssr";

export function toInsightSeverity(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function truncateTitle(rawTitle: string): string {
  const trimmed = rawTitle.trim();

  if (!trimmed) return "";

  return trimmed.length <= 200 ? trimmed : `${trimmed.slice(0, 199)}…`;
}

export function mapInsightRowToListItem(
  row: ActiveInsightRow,
): ActiveInsightListItem {
  const buildingTimezone =
    getBuildingTimezone(
      row.equipment_details.building.latitude,
      row.equipment_details.building.longitude,
    ) ?? "UTC";
  const { id: equipmentId, documentId: equipmentProfileId } =
    row.equipment_details;
  const location = row.equipment_details.building.name;

  if (row.insight_type === InsightType.RuleInsight) {
    const occurredAtMs = row.triggeredAt;
    const timeAgo = DateTime.fromMillis(occurredAtMs, {
      zone: buildingTimezone,
    }).toFormat("LLL d, yyyy · h:mm a");

    return {
      id: row.id,
      insightType: InsightType.RuleInsight,
      source: row.source,
      parentId: 0,
      title: truncateTitle(row.alert.name),
      timeAgo,
      equipmentLabel: row.equipment_details.name,
      equipmentId,
      equipmentProfileId,
      location,
      occurredAtMs,
      buildingTimezone,
      isReviewed: false,
      isResolved: false,
      severity: row.alert.severity,
      confidence: "",
    };
  }

  const occurredAt = DateTime.fromISO(row.ts_time.trim(), { zone: "utc" });
  const occurredAtMs = occurredAt.toMillis();
  const timeAgo = occurredAt
    .setZone(buildingTimezone)
    .toFormat("LLL d, yyyy · h:mm a");

  return {
    id: row.id,
    insightType: InsightType.AiInsight,
    source: row.source,
    parentId: row.parent_id ?? 0,
    title: truncateTitle(row.category),
    timeAgo,
    equipmentLabel: row.unit_tag.trim(),
    equipmentId,
    equipmentProfileId,
    location,
    occurredAtMs,
    buildingTimezone,
    isReviewed: row.is_reviewed,
    isResolved: row.is_resolved,
    resolutionCategory: row.quality_label,
    severity: toInsightSeverity(row.display_severity),
    confidence: row.confidence,
  };
}

export function getFaultSymptom(fault: AiFault): string {
  const symptom = fault.symptom?.trim();

  if (symptom) {
    return symptom;
  }

  return "No insight description is available for this fault yet.";
}

export function getFaultFeedback(fault: AiFault): string {
  return fault.feedback ?? "";
}
