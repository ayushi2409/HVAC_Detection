import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { CompositeRule, RuleType } from "@nclarityai/contracts";
import { useMutation } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useRef } from "react";
import { useForm } from "react-hook-form";

import queryClient from "@/config/queryClient";
import { CustomInsightsService } from "../service";
import {
  RuleCreationInputSchema,
  RuleCreationOutputSchema,
  RuleCreationValidationSchema,
  ruleCreationValidationSchema,
} from "../validations";
import { useGetRuleDetailQuery } from "./customInsights.queries";

export function useEditInsight(defaultValues?: CompositeRule) {
  const router = useRouter();
  const { ruleId } = useParams<{ ruleId: string }>();
  const ruleDetailQuery = useGetRuleDetailQuery(ruleId, {
    initialData: defaultValues,
  });
  const ruleDetailData = convertFromRuleDetailQueryData(ruleDetailQuery.data);

  const form = useForm<
    RuleCreationInputSchema,
    unknown,
    RuleCreationOutputSchema
  >({
    defaultValues: ruleDetailData ?? {},
    resolver: zodResolver(ruleCreationValidationSchema),
  });
  const toastId = useRef<string | number>("");

  const editInsightMutation = useMutation<
    CompositeRule,
    unknown,
    { ruleId: string; payload: CompositeRule }
  >({
    mutationFn: CustomInsightsService.updateRule,
    mutationKey: ["updateRule"],
    onMutate: () => {
      toastId.current = toast.loading("Updating insight");
    },
    onSuccess: () => {
      toast.success("Insight updated successfully", {
        id: toastId.current,
      });

      form.reset();
      queryClient.invalidateQueries({
        queryKey: ["customInsights"],
        exact: false,
      });
    },
    onError: () => {
      toast.error("Unable to update insight, please try again", {
        id: toastId.current,
      });
    },
  });

  const onSubmit = async (data: RuleCreationValidationSchema) => {
    const mapped = {
      ...data,
      type: data.frequency ? RuleType.Trendy : RuleType.Static,
    } as CompositeRule;

    await editInsightMutation.mutateAsync({
      ruleId: ruleId as string,
      payload: mapped,
    });

    router.push(`/insights/${ruleId}`);
  };

  return {
    form,
    ruleDetailQuery,
    onSubmit: form.handleSubmit(onSubmit),
  };
}

function convertFromRuleDetailQueryData(
  data?: CompositeRule,
): RuleCreationValidationSchema | undefined {
  if (!data) {
    return undefined;
  }

  return {
    ...data,
    sets: data.sets.map((set) => ({
      ...set,
      setModifier: set.setModifier ?? undefined,
      groups: set.groups.map((group) => ({
        ...group,
        conditionInput: {
          ...group.conditionInput,
          transformer: group.conditionInput.transformer ?? undefined,
          transformerLabel: group.conditionInput.transformerLabel ?? undefined,
          transformerSource:
            group.conditionInput.transformerSource ?? undefined,
        },
        input: {
          ...group.input,
          transformer: group.input.transformer ?? undefined,
          transformerLabel: group.input.transformerLabel ?? undefined,
          transformerSource: group.input.transformerSource ?? undefined,
        },
      })),
    })),
  };
}
