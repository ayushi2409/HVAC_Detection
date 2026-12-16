"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { BuildOpsSiteSelection } from "@/app/(private)/buildings/_core/components/buildOpsMapping";
import { buildingsQueryKeys } from "@/app/(private)/buildings/_core/queryKeys";
import { customersKeys } from "@/core/factories/queryKeys.factory";
import BuildingsService from "../../../app/(private)/buildings/_core/client";
import { useFeedbackMessagesContext } from "../../../core/contexts/FeedbackMessages/useFeedbackMessageContext";
import {
  BuildingFormSchema,
  buildingFormValidationSchema,
} from "../validations/buildingFormSchema";

export function useAddBuilding() {
  const router = useRouter();
  const [fileError, setFileError] = useState<string | null>(null);
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const fileRef = useRef<File>();
  const urlParams = useSearchParams();
  const queryClient = useQueryClient();
  const [buildOpsSite, setBuildOpsSite] = useState<
    BuildOpsSiteSelection | undefined
  >(undefined);

  const onSiteChange = useCallback(
    (buildOpsSiteId: string | null, buildOpsSiteName: string | null) => {
      setBuildOpsSite({ buildOpsSiteId, buildOpsSiteName });
    },
    [],
  );

  const fileMutation = useMutation({
    mutationFn: (buildingId: string) =>
      BuildingsService.createBuildingPicture({
        buildingId,
        buildingPicture: fileRef.current as File,
      }),
    mutationKey: ["createBuildingPicture"],
    onSuccess: (response) => {
      router.push(`/buildings/${response.id}`);
      setFeedbackMessagesState({
        message: "Building created successfully",
        open: true,
        variant: "success",
      });

      queryClient.invalidateQueries({
        queryKey: buildingsQueryKeys.list,
      });

      queryClient.invalidateQueries({
        queryKey: customersKeys.list,
      });
    },
    onError: () => {
      setFeedbackMessagesState({
        message:
          "The image could not be saved, the building information was saved.",
        open: true,
        variant: "error",
      });
    },
  });

  const buildingMutation = useMutation({
    mutationFn: BuildingsService.createBuilding,
    mutationKey: ["createBuilding"],
    onError: () => {
      setFeedbackMessagesState({
        message: "Unable to create building, please try again",
        open: true,
        variant: "error",
      });
    },
    onMutate: () => {
      setFeedbackMessagesState({
        message: "Creating building...",
        open: true,
        variant: "info",
      });
    },
    onSuccess: (response) => {
      if (fileRef.current === undefined) {
        setFeedbackMessagesState({
          message: "Building updated successfully",
          open: true,
          variant: "success",
        });
        router.push(`/buildings/${response.id}`);
      } else {
        fileMutation.mutate(response.id);
      }
    },
    retry: false,
  });

  const form = useForm({
    resolver: zodResolver(buildingFormValidationSchema),
    defaultValues: {
      customerId: (urlParams.get("customerId") ?? "") as string,
    },
  });

  const onSubmit = (values: BuildingFormSchema) => {
    const buildingPayload = {
      ...values,
      img: "img",
      ...(buildOpsSite !== undefined && {
        buildOpsSiteId: buildOpsSite.buildOpsSiteId,
        buildOpsSiteName: buildOpsSite.buildOpsSiteName,
      }),
    };

    return buildingMutation.mutate(buildingPayload);
  };

  const onFileChange = (file: File) => {
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
    const maxSizeInBytes = 500 * 1024;

    if (!allowedTypes.includes(file.type)) {
      setFileError("Only jpg, jpeg or png files are allowed.");

      return;
    }

    if (file.size > maxSizeInBytes) {
      setFileError("File must be less than 500 kb.");

      return;
    }

    setFileError(null);
    fileRef.current = file;
  };

  return {
    ...buildingMutation,
    form,
    onSubmit,
    fileRef,
    fileError,
    onFileChange,
    onSiteChange,
  };
}
