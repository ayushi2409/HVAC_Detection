"use client";

import {
  TableComponent as Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TextField,
} from "@nclarity/ui";
import { Controller, useFieldArray } from "react-hook-form";

import { InsightParametersPoint } from "../types";
import { EquipmentProfileInputFormShape } from "../validations";

export function InsightParametersForm() {
  const { fields } = useFieldArray<
    EquipmentProfileInputFormShape,
    "alertConfiguration"
  >({
    name: "alertConfiguration",
  });

  return (
    <div className="overflow-hidden rounded-md border border-solid border-gray-200 bg-white text-black/[87%] shadow-md transition-shadow">
      <div className="flex items-center p-4">
        <h2 className="text-brand-500 m-0 text-2xl font-normal leading-5">
          Insight Parameters
        </h2>
      </div>
      <div className="p-4 last:pb-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="border-x-0 border-b border-t-0 border-solid border-gray-200 p-0 py-1 text-sm">
                Data Point
              </TableHead>
              <TableHead className="border-x-0 border-b border-t-0 border-solid border-gray-200 p-0 py-1 text-center text-sm">
                <span className="">Recommended Zone</span>
                <br />
                <span className="text-xs font-normal">Target Value (+/-)</span>
              </TableHead>
              <TableHead className="border-x-0 border-b border-t-0 border-solid border-gray-200 p-0 py-1 text-center text-sm">
                <span className="">Current Zone</span>
                <br />
                <span className="text-xs font-normal">Target Value (+/-)</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields.map((field, index) => (
              <TableRow key={field.id}>
                <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 p-0 py-1 text-sm">
                  {
                    InsightParametersPoint[
                      field.point as keyof typeof InsightParametersPoint
                    ]
                  }
                </TableCell>
                <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 p-0 py-1 text-center">
                  {field.recommended}
                </TableCell>
                <TableCell className="border-x-0 border-b border-t-0 border-solid border-gray-200 p-0 py-1">
                  <Controller
                    name={`alertConfiguration.${index}.current`}
                    render={({ field, fieldState }) => (
                      <TextField
                        ref={field.ref}
                        margin="dense"
                        fieldSize="small"
                        type="number"
                        invalid={Boolean(fieldState.error?.message)}
                        helperText={fieldState.error?.message}
                        value={field.value}
                        name={field.name}
                        inputClassName="text-center"
                        onBlur={field.onBlur}
                        onChange={(event) => {
                          if (event.target.value === "") {
                            field.onChange("");

                            return;
                          }

                          field.onChange(Number(event.target.value));
                        }}
                      />
                    )}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
