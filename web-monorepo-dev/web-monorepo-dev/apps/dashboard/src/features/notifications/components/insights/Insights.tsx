"use client";

import { useFieldArray } from "react-hook-form";

import { UserPreferencesFormValues } from "../../validations/userPreferenceValidationsForm";
import { InsightsCell } from "./insightsCell";

export function Insights() {
  const { fields } = useFieldArray<UserPreferencesFormValues, "insights">({
    name: "insights",
  });

  return (
    <div className="rounded-lg bg-white p-4 shadow">
      <h2 className="text-brand m-0 p-0 text-2xl font-normal">Insights</h2>
      <table className="w-full">
        <thead className="border-b border-gray-200 bg-purple-50">
          <tr>
            <th className="px-6 py-4 text-left">
              <p className="m-0 p-0 text-sm font-semibold uppercase tracking-wide text-gray-700">
                Alert Name
              </p>
            </th>
            <th className="px-6 py-4 text-center">
              <p className="m-0 p-0 text-sm font-semibold uppercase tracking-wide text-gray-700">
                Severity
              </p>
            </th>
            <th className="px-6 py-4 text-center">
              <p className="m-0 p-0 text-sm font-semibold uppercase tracking-wide text-gray-700">
                Active
              </p>
            </th>
          </tr>
        </thead>
        <tbody>
          {fields.map((field, index) => {
            return (
              <tr
                key={field.id}
                className="transition-colors duration-150 ease-in-out hover:bg-gray-50"
              >
                <InsightsCell
                  alertName={field.name}
                  severity={field.severity}
                  index={index}
                />
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
