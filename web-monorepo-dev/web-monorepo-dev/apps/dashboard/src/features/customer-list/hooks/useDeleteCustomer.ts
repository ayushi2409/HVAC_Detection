import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import { useFeedbackMessagesContext } from "../../../core/contexts/FeedbackMessages/useFeedbackMessageContext";
import CustomersService from "../../../core/services/customers.service";

type UseDeleteCustomerOptions = {
  onSuccess?: () => void;
};

export function useDeleteCustomer(options: UseDeleteCustomerOptions = {}) {
  const [showConfirm, setShowConfirm] = useState(true);
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();

  const customerDeleteMutation = useMutation({
    mutationFn: CustomersService.deleteCustomer,
    mutationKey: ["deleteCustomer"],
    onSuccess: () => {
      setFeedbackMessagesState({
        open: true,
        variant: "success",
        message: "Customer deleted successfully",
      });
      if (options.onSuccess) {
        options.onSuccess();
      }
      setShowConfirm(false);
    },
    onError: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Unable to delete customer, please try again",
        variant: "error",
      });
    },
    retry: false,
  });

  const deleteCustomer = (customerId: string) => {
    customerDeleteMutation.mutate(customerId);
  };

  return {
    deleteCustomer,
    showConfirm,
    setShowConfirm,
  };
}
