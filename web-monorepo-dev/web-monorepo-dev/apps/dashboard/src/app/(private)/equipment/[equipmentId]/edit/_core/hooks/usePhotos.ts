"use client";

import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useParams } from "next/navigation";
import { DragEventHandler, useRef, useState } from "react";

import EquipmentService from "@/app/(private)/equipment/_core/service.client";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import {
  useGetEquipmentByIdQuery,
  useGetEquipmentPhotosQuery,
} from "@/core/queries/equipment.queries";

export function usePhotos() {
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const equipmentQuery = useGetEquipmentByIdQuery(equipmentId as string);
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const uploadFilesMutation = useMutation<
    string,
    AxiosError,
    { equipmentId: string; files: FileList }
  >({
    mutationFn: EquipmentService.uploadEquipmentPhotos,
    retry: false,
    onMutate: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Uploading photos...",
        variant: "info",
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Photos uploaded successfully",
        variant: "success",
      });
    },
    onError: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Unable to upload photos, please try again",
        variant: "error",
      });
    },
  });
  const deletePhotoMutation = useMutation<
    void,
    AxiosError,
    { equipmentId: string; photoId: string }
  >({
    mutationFn: EquipmentService.deleteEquipmentPhoto,
    retry: false,
    onMutate: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Deleting photo...",
        variant: "info",
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Photo deleted successfully",
        variant: "success",
      });
    },
    onError: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Unable to delete photo, please try again",
        variant: "error",
      });
    },
  });
  const equipmentPhotosQuery = useGetEquipmentPhotosQuery(
    equipmentQuery.data?.id ?? "",
    {
      enabled: !!equipmentQuery.data?.pulseId,
    },
  );
  const formRef = useRef<HTMLFormElement>(null);
  // used to open the upload modal
  const [shouldShowUploadModal, setShouldShowUploadModal] = useState(false);
  // used to style the dropzone
  const [isDropping, setIsDropping] = useState(false);
  const [canSubmit, setCanSubmit] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultListener: React.DragEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const onDragStarted: DragEventHandler<HTMLFormElement> = (_event) => {
    setIsDropping(true);
  };

  const onDragEnded: DragEventHandler<HTMLFormElement> = (_event) => {
    setIsDropping(false);
  };

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (fileInputRef.current) {
      uploadFilesMutation
        .mutateAsync({
          equipmentId: equipmentQuery.data?.id ?? "",
          files: fileInputRef.current.files as FileList,
        })
        .then(() => {
          equipmentPhotosQuery.refetch();
          setShouldShowUploadModal(false);
          setCanSubmit(false);
          formRef.current?.reset();
        });
    }
  };

  const eventHandlers = {
    drag: (event: React.DragEvent<HTMLFormElement>) => {
      defaultListener(event);
    },
    dragstart: (event: React.DragEvent<HTMLFormElement>) => {
      defaultListener(event);
    },
    dragend: (event: React.DragEvent<HTMLFormElement>) => {
      defaultListener(event);
      onDragEnded(event);
    },
    dragover: (event: React.DragEvent<HTMLFormElement>) => {
      defaultListener(event);
      onDragStarted(event);
    },
    dragenter: (event: React.DragEvent<HTMLFormElement>) => {
      defaultListener(event);
      onDragStarted(event);
    },
    dragleave: (event: React.DragEvent<HTMLFormElement>) => {
      defaultListener(event);
      onDragEnded(event);
    },
    drop: (event: React.DragEvent<HTMLFormElement>) => {
      defaultListener(event);
      onDragEnded(event);

      if (event.dataTransfer.files.length > 0) {
        if (fileInputRef.current) {
          fileInputRef.current.files = event.dataTransfer.files;
          setCanSubmit(true);
        }
      }
    },
    submit: handleSubmit,
    onInputChange: () => {
      if (fileInputRef.current) {
        if (fileInputRef.current.files) {
          setCanSubmit(true);
        }
      }
    },
  };

  const onDeletePhoto = (photoId: string) => {
    deletePhotoMutation
      .mutateAsync({
        equipmentId: equipmentQuery.data?.id ?? "",
        photoId,
      })
      .then(() => {
        equipmentPhotosQuery.refetch();
      });
  };

  return {
    shouldShowUploadModal,
    setShouldShowUploadModal,
    fileInputRef,
    isDropping,
    eventHandlers,
    canSubmit,
    uploadFilesMutation,
    formRef,
    equipmentPhotosQuery,
    onDeletePhoto,
  };
}
