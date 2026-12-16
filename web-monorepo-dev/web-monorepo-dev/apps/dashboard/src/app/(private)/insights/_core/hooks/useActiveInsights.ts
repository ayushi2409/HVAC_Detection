import { CompositeRule } from "@nclarityai/contracts";
import { useMutation } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import queryClient from "@/config/queryClient";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import {
  getEquipmentByIdQueryDef,
  useGetEquipmentByIdQuery,
} from "@/core/queries/equipment.queries";
import { CustomInsightsService } from "../service";

export function useActiveInsights(ruleSet: CompositeRule) {
  const { equipmentId } = useParams<{ equipmentId: string }>();

  const equipmentQuery = useGetEquipmentByIdQuery(equipmentId as string);
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const equipmentQueryDef = getEquipmentByIdQueryDef(equipmentId as string);
  const ruleSetToEquipmentPredicate = (insight: {
    insightRule: CompositeRule;
    isActive: boolean;
    equipmentId: string;
  }) => {
    return insight.insightRule?.id === ruleSet.id;
  };

  const mutation = useMutation({
    mutationFn: CustomInsightsService.assignRuleToEquipment,
    mutationKey: ["assignRuleToEquipment"],
    onMutate: async (newRuleSetToEquipment) => {
      await queryClient.cancelQueries(equipmentQueryDef.queryKey);

      const previousEquipment = equipmentQuery.data;

      const newEquipment = {
        ...previousEquipment,
        insights: previousEquipment?.insights.map((insight) => {
          if (insight?.insightRule?.id === ruleSet?.id) {
            return {
              ...insight,
              isActive: newRuleSetToEquipment.isActive,
            };
          }

          return insight;
        }),
      };

      if (
        previousEquipment?.insights.findIndex(ruleSetToEquipmentPredicate) ===
        -1
      ) {
        newEquipment.insights?.push({
          insightRule: ruleSet,
          isActive: newRuleSetToEquipment.isActive,
          equipmentId: newRuleSetToEquipment.equipmentId,
        });
      }

      queryClient.setQueryData(equipmentQueryDef.queryKey ?? [], newEquipment);

      return { previousEquipment, newEquipment };
    },
    onSettled: () => {
      equipmentQuery.refetch();
    },
    onError: (error) => {
      console.error(error);
      setFeedbackMessagesState({
        open: true,
        message: "Unable to update insight status",
        variant: "error",
      });
    },
  });

  return {
    mutation,
  };
}
