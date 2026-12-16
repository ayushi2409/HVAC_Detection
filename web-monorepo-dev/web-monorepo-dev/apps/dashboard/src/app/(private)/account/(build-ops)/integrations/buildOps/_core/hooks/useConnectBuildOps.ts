import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import { formatTenantId, validateForm } from "../helpers/validation";
import type { FormErrors, FormValues } from "../types/types";

export function useConnectBuildOps(onSuccess: () => void, onError: () => void) {
  const queryClient = useQueryClient();
  const [fields, setFields] = useState<FormValues>({
    clientId: "",
    clientSecret: "",
    tenantId: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const mutation = useMutation({
    mutationFn: IntegrationsService.connectBuildOps,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: integrationsKeys.buildopsConnection(),
      });
      onSuccess();
    },
    onError,
  });

  function handleChange(field: keyof FormValues, value: string) {
    const formatted = field === "tenantId" ? formatTenantId(value) : value;

    setFields((prev) => ({ ...prev, [field]: formatted }));
  }

  function reset(tenantId = "") {
    setFields({ clientId: "", clientSecret: "", tenantId });
    setErrors({});
  }

  function connect(): boolean {
    const validationErrors = validateForm(fields);

    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);

      return false;
    }

    mutation.mutate(fields);

    return true;
  }

  return {
    fields,
    errors,
    handleChange,
    reset,
    connect,
    isLoading: mutation.isLoading,
  };
}
