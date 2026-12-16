import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { getEquipmentNotesQueryDefinition } from "@/app/(private)/equipment/_core/queryDefinitions";
import EquipmentService from "@/app/(private)/equipment/_core/service.client";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";

export function usePinEquipmentNote(params: { noteId: string }) {
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const equipmentQuery = useGetEquipmentByIdQuery(equipmentId);
  const equipmentNotesQueryDefinition = getEquipmentNotesQueryDefinition(
    equipmentQuery.data?.id ?? "",
  );
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationKey: ["pinNoteMutation", params.noteId],
    mutationFn: (isPinned: boolean) =>
      EquipmentService.updateNote({
        equipmentId: equipmentQuery.data?.id ?? "",
        noteId: params.noteId,
        payload: {
          isPinned,
        },
      }),
    onSettled: () => {
      queryClient.invalidateQueries(equipmentNotesQueryDefinition.queryKey);
    },
    onError: (error) => {
      console.error(error);

      setFeedbackMessagesState({
        message: "Error pinning your note, please try again later.",
        open: true,
        variant: "error",
      });
    },
  });

  return mutation;
}
