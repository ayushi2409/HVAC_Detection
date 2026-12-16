import { GetAllEquipmentResponseData } from "@/app/(private)/equipment/_core/service.client";
import { GetRulesResponseData } from "@/app/(private)/insights/_core/service";
import { UserPreferencesResponseData } from "@/core/services/preferences.service";
import {
  EquipmentItem,
  UserPreferencesFormValues,
} from "../validations/userPreferenceValidationsForm";
import { buildInitialSchedules } from "./buildInitialSchedules";

type EquipmentHierarchyTree = {
  [customerId: string]: {
    id: string;
    name: string;
    enabled: boolean;
    buildings: {
      id: string;
      name: string;
      enabled: boolean;
      equipment: EquipmentItem[];
    }[];
  };
};

export function getDefaultFormValues(
  preferencesResponse?: UserPreferencesResponseData,
  rulesResponse?: GetRulesResponseData,
  equipmentResponse?: GetAllEquipmentResponseData[],
): UserPreferencesFormValues {
  const savedInsights = preferencesResponse ? preferencesResponse.insights : [];

  const activeInsights = rulesResponse?.map((rule) => {
    const matchingInsight = savedInsights?.find(
      (insight) => insight.mongoRuleId === rule.id,
    );

    return {
      id: matchingInsight?.id,
      mongoRuleId: rule.id,
      name: rule.alert.name,
      severity: rule.alert.severity,
      enabled: Boolean(matchingInsight?.id),
    };
  });

  const enabledInsights = activeInsights?.filter((insight) => insight.enabled);

  const selectedEquipmentIds = new Set(
    preferencesResponse?.selectedEquipment ?? [],
  );

  const selectedEquipmentTree: EquipmentHierarchyTree = {};

  const ensureCustomerNode = (
    tree: EquipmentHierarchyTree,
    customerId: string,
    customerName: string,
  ) => {
    if (!tree[customerId]) {
      tree[customerId] = {
        id: customerId,
        name: customerName,
        enabled: false,
        buildings: [],
      };
    }

    return tree[customerId];
  };

  const ensureBuildingNode = (
    customerNode: EquipmentHierarchyTree[string],
    buildingId: string,
    buildingName: string,
  ) => {
    let buildingNode = customerNode.buildings.find(
      (building) => building.id === buildingId,
    );

    if (!buildingNode) {
      buildingNode = {
        id: buildingId,
        name: buildingName,
        enabled: false,
        equipment: [],
      };
      customerNode.buildings.push(buildingNode);
    }

    return buildingNode;
  };

  const updateCustomerAndBuildingFlags = (
    tree: EquipmentHierarchyTree,
    customerId: string,
  ) => {
    const customerNode = tree[customerId];

    if (!customerNode) return;

    customerNode.buildings.forEach((building) => {
      building.enabled = building.equipment.some(
        (equipment) => equipment.enabled,
      );
    });

    customerNode.enabled = customerNode.buildings.some(
      (building) => building.enabled,
    );
  };

  equipmentResponse?.forEach((equipment) => {
    if (!equipment.device) return;

    const { id: equipmentId, buildingId, building } = equipment;
    const { customerId, customer } = building;

    const equipmentName =
      equipment.equipmentProfile?.data?.equipmentInfo?.System?.Name ??
      equipment.pulseId;

    // ---- Selected Equipment ----
    {
      const isSelected = selectedEquipmentIds.has(equipmentId);

      const customerNode = ensureCustomerNode(
        selectedEquipmentTree,
        customerId,
        customer.name,
      );
      const buildingNode = ensureBuildingNode(
        customerNode,
        buildingId,
        building.name,
      );

      buildingNode.equipment.push({
        id: equipmentId,
        name: equipmentName,
        pulseId: equipment.pulseId,
        enabled: isSelected,
      });

      updateCustomerAndBuildingFlags(selectedEquipmentTree, customerId);
    }
  });

  return {
    emailNotify: preferencesResponse ? preferencesResponse.emailNotify : false,
    schedules: buildInitialSchedules(preferencesResponse?.schedules ?? []),
    selectedEquipment: Object.values(selectedEquipmentTree),
    utcOffset: String(preferencesResponse?.schedules?.[0]?.utcOffset ?? "-8"), // default to PST
    insights: activeInsights,
    activeSeverityGeneral: enabledInsights?.some(
      (insight) => insight.severity === "General",
    ),
    activeSeverityModerate: enabledInsights?.some(
      (insight) => insight.severity === "Moderate",
    ),
    activeSeverityCritical: enabledInsights?.some(
      (insight) => insight.severity === "Critical",
    ),
    autonomousSeverities:
      preferencesResponse?.aiInsightSeverities.map(
        (preference) => preference.severity,
      ) ?? [],
  };
}
