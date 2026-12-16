import { Fragment } from "react";
import { FieldErrorsImpl, useFormContext } from "react-hook-form";

import { SimulationFormValues } from "../validations";

export function ErrorPresenter() {
  const { formState } = useFormContext<SimulationFormValues>();
  const { errors } = formState;
  const { telemetry: telemetryErrorsRows } = errors;

  return telemetryErrorsRows ? (
    <div className="my-4 text-red-500">
      <h4 className="leading-none">
        There are errors in the telemetry readings
      </h4>
      {telemetryErrorsRows.map?.((telemetryErrorRow, index) => {
        if (telemetryErrorRow === undefined) {
          return null;
        }

        return (
          <Fragment key={`row:${index}:errorList`}>
            <h5 className="my-0 mt-4 leading-none">Row {index + 1}</h5>
            <ul className="my-0 mt-2">
              {Object.entries(telemetryErrorRow).map(([key, value]) => {
                console.log("key", key, "value", value);
                const error = value as FieldErrorsImpl;

                return (
                  <li
                    key={`row:${index}:error:${key}`}
                    className="m-0 list-disc"
                  >
                    <span className="font-bold">{key}: </span>

                    {error.message?.message?.toString() ?? ""}
                  </li>
                );
              })}
            </ul>
          </Fragment>
        );
      })}
    </div>
  ) : null;
}
