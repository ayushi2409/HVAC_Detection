"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useParams, useRouter } from "next/navigation";
import { useRef } from "react";
import { useForm } from "react-hook-form";

import { useFeedbackMessagesContext } from "../../../core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { useGetCustomerQuery } from "../../../core/queries/customers.queries";
import CustomersService, {
  UpdateCustomerResponseData,
} from "../../../core/services/customers.service";
import {
  FormCustomer,
  formCustomerSchema,
} from "../validations/customerInfoFormSchema";

export function useEditCustomer() {
  const router = useRouter();
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const { customerId } = useParams<{ customerId: string }>();
  const customerQuery = useGetCustomerQuery(customerId);
  const fileRef = useRef<File>();

  const url = (customerQuery.data?.logo ?? "") as string;
  const parts = new URL(url).pathname.split("/");
  const img = parts[parts.length - 1].split("?")[0];

  const fileMutation = useMutation({
    mutationFn: (customerId: string) =>
      CustomersService.createCustomerLogo({
        customerId,
        customerLogo: fileRef.current as File,
      }),
    mutationKey: ["createCustomerLogo"],
    onSuccess: (response) => {
      router.push(`/customers/${response.id}`);
      setFeedbackMessagesState({
        message: "Customer updated successfully",
        open: true,
        variant: "success",
      });
    },
    onError: () => {
      setFeedbackMessagesState({
        message: "Unable to update customer logo, please try again",
        open: true,
        variant: "error",
      });
    },
  });

  const editMutation = useMutation<
    UpdateCustomerResponseData,
    AxiosError,
    FormCustomer & { regions?: string[]; logo: string }
  >({
    mutationFn: (customerData) =>
      CustomersService.updateCustomer(customerId ?? "", customerData),
    mutationKey: ["updateCustomer"],
    onMutate: () => {
      setFeedbackMessagesState({
        message: "Updating customer information",
        open: true,
        variant: "info",
      });
    },
    onError: () => {
      setFeedbackMessagesState({
        message: "Unable to update customer, please try again",
        open: true,
        variant: "error",
      });
    },
    onSuccess: (data) => {
      if (fileRef.current === undefined) {
        router.push(`/customers/${data.id}`);
        setFeedbackMessagesState({
          message: "Customer updated successfully",
          open: true,
          variant: "success",
        });
      } else {
        fileMutation.mutate(data.id);
      }
    },
    retry: false,
  });

  const form = useForm({
    resolver: zodResolver(formCustomerSchema),
    defaultValues: {
      name: customerQuery.data?.name ?? "",
      email: customerQuery.data?.email,
      phone: customerQuery.data?.phone,
      representative: customerQuery.data?.representative,
    },
  });

  const onSubmit = (values: FormCustomer) => {
    editMutation.mutate({
      name: values.name,
      email: values.email,
      phone: values.phone,
      representative: values.representative,
      logo: img === "" ? "img" : img,
    });
  };

  const onFileChange = (file: File) => {
    fileRef.current = file;
  };

  return {
    editMutation,
    form,
    fileRef,
    onSubmit,
    onFileChange,
    customerQuery,
  };
}
