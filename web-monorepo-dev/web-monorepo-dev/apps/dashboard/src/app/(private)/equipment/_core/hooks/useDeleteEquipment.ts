import { useMutation, useQueryClient } from "@tanstack/react-query";

import EquipmentService from "@/app/(private)/equipment/_core/service.client";
import { unmarkEquipmentToDelete } from "@/app/(private)/equipment/_core/store/deleteEquipment";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { equipmentKeys } from "@/core/factories/queryKeys.factory";

export default function useDeleteEquipment() {
  const queryClient = useQueryClient();
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const userDeleteMutation = useMutation({
    mutationFn: EquipmentService.deleteEquipment,
    mutationKey: ["deleteEquipment"],
    onMutate: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Deleting equipment...",
        variant: "info",
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        open: true,
        variant: "success",
        message: "Equipment deleted successfully",
      });
      queryClient.invalidateQueries(equipmentKeys.list);
      unmarkEquipmentToDelete();
    },
    onError: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Unable to delete equipment, please try again",
        variant: "error",
      });
    },
    retry: false,
  });

  return userDeleteMutation;
}
