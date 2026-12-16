import { FieldPath } from "react-hook-form";

import { RuleCreationValidationSchema } from "@/app/(private)/insights/_core/validations";

export type LabelInputRendererProps = {
  name: FieldPath<RuleCreationValidationSchema>;
  label: string;
};
