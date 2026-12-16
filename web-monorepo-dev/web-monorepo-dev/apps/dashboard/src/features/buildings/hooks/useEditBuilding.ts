/* eslint-disable import/no-unresolved */
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { useGetBuildingQuery } from "@/app/(private)/buildings/[buildingId]/_core/hooks/useGetBuildingQuery";
import { BuildOpsSiteSelection } from "@/app/(private)/buildings/_core/components/buildOpsMapping";
import BuildingsService, {
  BuildingWithCustomerAndContact,
} from "../../../app/(private)/buildings/_core/client";
import { useFeedbackMessagesContext } from "../../../core/contexts/FeedbackMessages/useFeedbackMessageContext";
import {
  BuildingFormSchema,
  buildingFormValidationSchema,
} from "../validations/buildingFormSchema";

export function useEditBuilding() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileRef = useRef<File>();
  const { buildingId } = useParams<{ buildingId: string }>();
  const [fileError, setFileError] = useState<string | null>(null);
  const [buildOpsSite, setBuildOpsSite] = useState<
    BuildOpsSiteSelection | undefined
  >(undefined);
  const buildingQuery = useGetBuildingQuery(buildingId);

  const { setFeedbackMessagesState } = useFeedbackMessagesContext();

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
      setFeedbackMessagesState({
        message: "Building updated successfully",
        open: true,
        variant: "success",
      });
      router.push(`/buildings/${response.id}`);
    },
    onError: () => {
      setFeedbackMessagesState({
        message: "Unable to update building logo, please try again",
        open: true,
        variant: "error",
      });
    },
  });

  const editMutation = useMutation<
    BuildingWithCustomerAndContact,
    AxiosError,
    BuildingFormSchema
  >({
    mutationFn: (buildingData) =>
      BuildingsService.updateBuilding(buildingId as string, buildingData),
    mutationKey: ["updateBuilding"],
    onError: () => {
      setFeedbackMessagesState({
        message: "Unable to update building, please try again",
        open: true,
        variant: "error",
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: integrationsKeys.buildopsSiteMappings(),
      });
      if (fileRef.current === undefined) {
        setFeedbackMessagesState({
          message: "Building updated successfully",
          open: true,
          variant: "success",
        });
        router.push(`/buildings/${data.id}`);
      } else {
        fileMutation.mutate(data.id);
      }
    },
    onMutate: () => {
      setFeedbackMessagesState({
        message: "Updating Building...",
        open: true,
        variant: "info",
      });
    },
    retry: false,
  });

  const form = useForm({
    resolver: zodResolver(buildingFormValidationSchema),
    resetOptions: { keepDirtyValues: true },
    values: {
      name: buildingQuery.data?.name ?? "",
      address: buildingQuery.data?.address ?? "",
      city: buildingQuery.data?.city ?? "",
      state: buildingQuery.data?.state ?? "",
      zipcode: buildingQuery.data?.zipcode ?? "",
      country: buildingQuery.data?.country ?? "",
      longitude: buildingQuery.data?.longitude ?? 0,
      latitude: buildingQuery.data?.latitude ?? 0,
      customerId: buildingQuery.data?.customerId ?? "",
      street: buildingQuery.data?.address ?? "",
      regionId: buildingQuery.data?.regionId ?? "",
      contactInfo: {
        email: buildingQuery.data?.contactInfo?.email ?? "",
        phone: buildingQuery.data?.contactInfo?.phone ?? "",
        name: buildingQuery.data?.contactInfo?.name ?? "",
      },
    },
  });

  const onSubmit = async (values: BuildingFormSchema) => {
    const buildingPayload = {
      ...values,
      img: "img",
      ...(buildOpsSite !== undefined && {
        buildOpsSiteId: buildOpsSite.buildOpsSiteId,
        buildOpsSiteName: buildOpsSite.buildOpsSiteName,
      }),
    };

    return editMutation.mutateAsync(buildingPayload);
  };

  const onRemovePicture = () => {
    fileRef.current = undefined;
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
    editMutation,
    form,
    fileRef,
    onSubmit,
    buildingId,
    buildingQuery,
    fileError,
    onFileChange,
    onRemovePicture,
    onSiteChange,
  };
}
