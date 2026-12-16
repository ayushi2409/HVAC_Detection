import {
  CriticalSeverityIcon,
  GeneralSeverityIcon,
  ModerateSeverityIcon,
} from "@nclarity/ui";
import { SvgIconProps } from "@mui/material";
import { RuleAlertSeverity } from "@nclarityai/contracts";
import { FC } from "react";

export const severityIcons: Record<RuleAlertSeverity, FC<SvgIconProps>> = {
  critical: CriticalSeverityIcon,
  moderate: ModerateSeverityIcon,
  general: GeneralSeverityIcon,
  stable: GeneralSeverityIcon,
};
