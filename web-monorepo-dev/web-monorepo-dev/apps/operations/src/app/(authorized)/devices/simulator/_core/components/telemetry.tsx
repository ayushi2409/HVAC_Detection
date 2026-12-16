import { Button, TextField } from "@nclarity/ui";
import {
  DocumentDuplicateIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import {
  Collapse,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { Controller, FieldPath, useFormContext } from "react-hook-form";

import { useTelemetryForm } from "../hooks/useTelemetryForm";
import {
  SimulationFormValues,
  simulationFormTelemetryDefaultValue,
  telemetryKeys,
} from "../validations";
import { ErrorPresenter } from "./error";

export function TelemetryForm(props: React.ComponentPropsWithoutRef<"div">) {
  const { children } = props;
  const { watch } = useFormContext<SimulationFormValues>();
  const { shouldShowForm, fieldArray } = useTelemetryForm();
  const { fields, append, remove } = fieldArray;
  const telemetry = watch("telemetry");

  return (
    <Collapse in={shouldShowForm}>
      <div className="flex justify-between">
        <div>
          <Button
            onClick={() => {
              append(simulationFormTelemetryDefaultValue);
            }}
          >
            Add Telemetry Reading
          </Button>
        </div>
        <div>{children}</div>
      </div>
      <div className="my-4">
        <ErrorPresenter />
        <TableContainer
          classes={{
            root: "max-w-screen-sm lg:max-w-screen-md xl:max-w-screen-lg 2xl:max-w-screen-xl py-4",
          }}
        >
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Actions</TableCell>
                {telemetryKeys.map((key) => (
                  <TableCell key={key}>{key}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {fields.map((field, index) => (
                <TableRow key={field.id}>
                  <TableCell padding="none" classes={{ root: "min-w-[100px]" }}>
                    <IconButton
                      classes={{ root: "mx-2" }}
                      size="small"
                      onClick={() => {
                        append(telemetry[index]);
                      }}
                    >
                      <span className="sr-only">Copy last reading</span>
                      <DocumentDuplicateIcon className="h-6 w-6" />
                    </IconButton>
                    {index === 0 ? null : (
                      <IconButton
                        size="small"
                        onClick={() => {
                          remove(index);
                        }}
                      >
                        <span className="sr-only">Remove {index + 1} item</span>
                        <XCircleIcon className="h-6 w-6" />
                      </IconButton>
                    )}
                  </TableCell>
                  {telemetryKeys.map((key) => (
                    <TableCell
                      key={`field:${field.id}:${key}`}
                      classes={{
                        root:
                          key === "watts" ? "min-w-[120px]" : "min-w-[100px]",
                      }}
                    >
                      <Controller<SimulationFormValues>
                        name={
                          `telemetry.${index}.${key}` as FieldPath<SimulationFormValues>
                        }
                        render={({ field, fieldState }) => (
                          <TextField
                            ref={field.ref}
                            isFullWidth
                            margin="dense"
                            fieldSize="small"
                            name={field.name}
                            value={(field.value as string) ?? ""}
                            type="number"
                            invalid={Boolean(fieldState.error)}
                            step={key === "watts" ? 1 : 0.1}
                            className="text-xs"
                            onChange={(event) => {
                              if (event.target.value === "") {
                                field.onChange({
                                  ...event,
                                  target: {
                                    ...event.target,
                                    value: null,
                                  },
                                });

                                return;
                              }

                              field.onChange({
                                ...event,
                                target: {
                                  ...event.target,
                                  value: parseFloat(event.target.value),
                                },
                              });
                            }}
                          />
                        )}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
    </Collapse>
  );
}
