import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useNotesModalStore } from "@/app/(private)/equipment/[equipmentId]/details/_core/store";
import { getEquipmentNotesQueryDefinition } from "@/app/(private)/equipment/_core/queryDefinitions";
import EquipmentService from "@/app/(private)/equipment/_core/service.client";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  isPinned: z.boolean().default(false),
});

export type NoteFormValues = z.infer<typeof formSchema>;

export function useUpdateNotes() {
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const equipmentQuery = useGetEquipmentByIdQuery(equipmentId);
  const equipmentNotesQueryDefinition = getEquipmentNotesQueryDefinition(
    equipmentQuery.data?.id ?? "",
  );
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const queryClient = useQueryClient();
  const { note, onClose: onModalClose } = useNotesModalStore((state) => ({
    note: state.note,
    onClose: state.onClose,
  }));

  const notesMutation = useMutation({
    mutationFn: EquipmentService.createNote,
    mutationKey: ["upsertNotes"],
    onMutate: () => {
      setFeedbackMessagesState({
        message: "Creating notes...",
        open: true,
        variant: "info",
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        message: "Notes created successfully",
        open: true,
        variant: "success",
      });
      queryClient.invalidateQueries(equipmentNotesQueryDefinition.queryKey);
      form.reset();
      onModalClose();
    },
    onError: () => {
      setFeedbackMessagesState({
        message: "Error updating notes, please try again later.",
        open: true,
        variant: "error",
      });
    },
  });

  const updateNotesMutation = useMutation({
    mutationFn: EquipmentService.updateNote,
    mutationKey: ["upsertNotes"],
    onMutate: () => {
      setFeedbackMessagesState({
        message: "Updating notes...",
        open: true,
        variant: "info",
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        message: "Notes updated successfully",
        open: true,
        variant: "success",
      });
      queryClient.invalidateQueries(equipmentNotesQueryDefinition.queryKey);
      form.reset();
      onModalClose();
    },
    onError: () => {
      setFeedbackMessagesState({
        message: "Error updating notes, please try again later.",
        open: true,
        variant: "error",
      });
    },
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: note?.title ?? "",
      content: note?.content ?? "",
      isPinned: note?.isPinned ?? false,
    },
  });

  useEffect(() => {
    if (note) {
      form.reset({
        title: note.title,
        content: note.content,
        isPinned: note.isPinned,
      });
    } else {
      form.reset({
        title: "",
        content: "",
        isPinned: false,
      });
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note]);

  const onSubmit = async (formValues: NoteFormValues) => {
    if (!equipmentQuery.data?.id) {
      return;
    }

    if (note) {
      return updateNotesMutation.mutateAsync({
        equipmentId: equipmentQuery.data.id,
        noteId: note.id!,
        payload: formValues,
      });
    }

    return notesMutation.mutateAsync({
      equipmentId: equipmentQuery.data.id,
      payload: formValues,
    });
  };

  const onClose = () => {
    onModalClose();
    form.reset();
  };

  return {
    form,
    onSubmit,
    onClose,
  };
}
