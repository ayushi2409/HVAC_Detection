import {
  AutocompleteChangeDetails,
  AutocompleteChangeReason,
} from "@mui/material";
import { Equipment } from "@nclarityai/contracts";
import { useFormContext } from "react-hook-form";

import { TelemetryHistoryFormValues } from "../../../../../features/telemetry-history/validations";

export function useEquipmentMultiple() {
  const { getValues } = useFormContext<TelemetryHistoryFormValues>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onChange = (onChangeFn: (...event: any[]) => void) => {
    return (
      _event: React.SyntheticEvent,
      newValue: (string | Equipment)[],
      reason: AutocompleteChangeReason,
      details?: AutocompleteChangeDetails<Equipment>,
    ) => {
      const oldValues = getValues("equipment");

      if (reason === "selectOption") {
        onChangeFn([...oldValues, details?.option.id]);
      }

      if (reason === "removeOption" && details?.option) {
        onChangeFn(oldValues.filter((id) => id !== details.option.id));
      }

      if (reason === "clear") {
        onChangeFn([]);
      }
    };
  };

  const getOptionLabel = (option: Equipment) => {
    // Value selected with enter, right from the input
    if (typeof option === "string") {
      return option;
    }
    // Add "xxx" option created dynamically
    if (option.pulseId) {
      return option.pulseId;
    }

    // Regular option
    return option.pulseId;
  };

  return {
    onChange,
    getOptionLabel,
  };
}
