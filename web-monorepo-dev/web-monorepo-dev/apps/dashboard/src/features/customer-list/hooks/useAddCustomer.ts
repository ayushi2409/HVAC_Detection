import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { useFeedbackMessagesContext } from "../../../core/contexts/FeedbackMessages/useFeedbackMessageContext";
import CustomersService from "../../../core/services/customers.service";
import {
  FormCustomer,
  formCustomerSchema,
} from "../validations/customerInfoFormSchema";

export function useAddCustomer() {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const fileRef = useRef<File>();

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
        message: "Customer created successfully",
        open: true,
        variant: "success",
      });
    },
  });

  const customerMutation = useMutation({
    mutationFn: CustomersService.createNewCustomer,
    mutationKey: ["createCustomer"],
    onError: () => {
      setFeedbackMessagesState({
        message: "Unable to create customer, please try again",
        open: true,
        variant: "error",
      });
    },
    onMutate: () => {
      setFeedbackMessagesState({
        message: "Creating customer...",
        open: true,
        variant: "info",
      });
    },
    onSuccess: (response) => {
      if (fileRef.current === undefined) {
        setFeedbackMessagesState({
          message: "Customer updated successfully",
          open: true,
          variant: "success",
        });
        router.push(`/customers/${response.id}`);
      } else {
        fileMutation.mutate(response.id);
      }
    },
    retry: false,
  });

  const form = useForm({
    resolver: zodResolver(formCustomerSchema),
  });

  const onSubmit = async (values: FormCustomer) => {
    const customer = {
      name: values.name,
      email: values.email,
      phone: values.phone,
      representative: values.representative,
      logo: "img",
    };

    return customerMutation.mutateAsync(customer);
  };

  const onFileChange = (file: File) => {
    fileRef.current = file;
  };

  return {
    customerMutation,
    form,
    onSubmit,
    isDialogOpen,
    setIsDialogOpen,
    fileRef,
    onFileChange,
  };
}
