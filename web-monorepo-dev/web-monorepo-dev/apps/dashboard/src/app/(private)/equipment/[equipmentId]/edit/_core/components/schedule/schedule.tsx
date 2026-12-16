"use client";

import { Button } from "@nclarity/ui";
import { PlusIcon } from "@heroicons/react/24/solid";
import { FormProvider } from "react-hook-form";

import { useScheduleForm } from "../../hooks/useScheduleForm";
import { ScheduleBlock } from "./scheduleBlock";

export function ScheduleForm() {
  const {
    form,
    addSchedule,
    removeSchedule,
    scheduleFields,
    onSubmit,
    isRemoving,
    isSubmitting,
  } = useScheduleForm();

  return (
    <div className="overflow-hidden rounded-md border border-solid border-gray-200 bg-white p-4 text-black/[87%] shadow-md transition-shadow">
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="flex items-center justify-between pb-4">
            <h2 className="text-brand-500 mb-4 mt-0 text-2xl font-normal leading-5">
              Schedule
            </h2>
            {form.formState.isDirty ? (
              <Button
                type="submit"
                variant="outlined"
                disabled={isSubmitting || isRemoving}
              >
                Save
              </Button>
            ) : null}
          </div>
          {scheduleFields.map((schedule, idx) => {
            return (
              <ScheduleBlock
                key={schedule.id}
                blockIndex={idx}
                onRemove={() => removeSchedule(schedule.originalId || "", idx)}
              />
            );
          })}

          <Button
            type="button"
            variant="outlined"
            size="small"
            className="border-brand-300 text-brand-600 hover:border-brand-400 hover:text-brand-800 w-full border-2 border-dashed bg-white p-2"
            onClick={addSchedule}
          >
            <PlusIcon className="text-brand-500 h-4 w-4" />
            Add Schedule
          </Button>
        </form>
      </FormProvider>
    </div>
  );
}
