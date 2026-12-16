"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  CompositeRule,
  RuleAlertSeverity,
  RuleCondition,
  RuleDispatcherAction,
  RuleInputSourceKey,
  RuleSetModifier,
  RuleType,
} from "@nclarityai/contracts";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { CustomInsightsService } from "@/app/(private)/insights/_core/service";
import queryClient from "@/config/queryClient";
import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { customInsightsKeys } from "@/core/factories/queryKeys.factory";
import {
  RuleCreationValidationSchema,
  ruleCreationValidationSchema,
} from "../validations";

export const initialGroupValue = {
  input: {
    source: RuleInputSourceKey.TelemetryValue,
    label: "",
    transformer: "",
    transformerSource: RuleInputSourceKey.TelemetryValue,
    transformerLabel: undefined,
  },
  condition: RuleCondition.EqualTo,
  conditionInput: {
    source: RuleInputSourceKey.TelemetryValue,
    label: "",
    transformer: "",
    transformerSource: RuleInputSourceKey.TelemetryValue,
    transformerLabel: undefined,
  },
};

export const initialSetValue = {
  setModifier: RuleSetModifier.AllOf,
  groups: [initialGroupValue],
};

const initialState: RuleCreationValidationSchema = {
  alert: {
    dispatcherAction: RuleDispatcherAction.TruckDispatch,
    name: "",
    recommendations: "",
    severity: RuleAlertSeverity.General,
  },
  conditionalOperator: "AND",
  sets: [initialSetValue],
  type: "Static",
  isActive: true,
  isDefault: false,
  accountId: "" as unknown as number,
  frequency: null,
  isCbmEnabled: false,
};

export function useCreateInsight(opts?: { onModalClose?: () => void }) {
  const { user } = useAuthenticationContext();

  const form = useForm({
    defaultValues: {
      ...initialState,
      accountId: user?.data?.accountId,
    },
    resolver: zodResolver(ruleCreationValidationSchema),
  });

  const router = useRouter();

  const { setFeedbackMessagesState } = useFeedbackMessagesContext();

  const createCustomInsightMutation = useMutation({
    mutationFn: CustomInsightsService.createCustomInsight,
    onMutate: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Creating Custom Insight",
        variant: "info",
      });
    },
    onSuccess: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Custom Insight successfully created",
        variant: "success",
      });

      if (opts?.onModalClose) {
        opts.onModalClose();
      }

      form.reset(initialState);
      queryClient.invalidateQueries(customInsightsKeys.list);
    },
    onError: () => {
      setFeedbackMessagesState({
        open: true,
        message: "Unable to create Custom Insight",
        variant: "error",
      });
    },
  });

  const onSubmit = async (data: RuleCreationValidationSchema) => {
    const mapped = {
      ...data,
      type: data.frequency ? RuleType.Trendy : RuleType.Static,
    };

    const response = await createCustomInsightMutation.mutateAsync(
      mapped as unknown as Partial<CompositeRule>,
    );

    if (response) {
      router.push(`/insights/${response.data.id}`);
    }
  };

  return {
    form,
    onSubmit: form.handleSubmit(onSubmit),
    onReset: () => form.reset(initialState),
  };
}
