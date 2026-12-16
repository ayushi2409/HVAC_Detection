import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  TextField,
} from "@nclarity/ui";
import { Transition } from "@headlessui/react";
import { ArrowRightIcon } from "@heroicons/react/24/solid";
import { zodResolver } from "@hookform/resolvers/zod";
import clsx from "clsx";
import { DateTime } from "luxon";
import { Fragment } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { useTimeSelectorStore } from "../core/store";

interface CustomDatePopoverProps {
  onApply: (start: string, end: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const formRange = z
  .object({
    startDate: z.string(),
    endDate: z.string(),
    changedField: z.enum(["startDate", "endDate"]).optional(),
  })
  .superRefine((data, ctx) => {
    const startDate = DateTime.fromISO(data.startDate);
    const endDate = DateTime.fromISO(data.endDate);

    if (endDate > DateTime.now()) {
      ctx.addIssue({
        code: "custom",
        message: "End date must be before today",
        path: [data.changedField ?? "endDate"],
      });
    }

    if (startDate > endDate) {
      ctx.addIssue({
        code: "custom",
        message: "Start date must be before end date",
        path: [data.changedField ?? "startDate"],
      });
    }

    if (endDate.diff(startDate, "days").days > 7) {
      ctx.addIssue({
        code: "custom",
        message: "Date range cannot exceed 7 days",
        path: [data.changedField ?? "startDate"],
      });
    }
  });

type FormRange = z.infer<typeof formRange>;

export function CustomDatePopover({
  onApply,
  isOpen,
  setIsOpen,
}: CustomDatePopoverProps) {
  const { startDate, endDate } = useTimeSelectorStore();
  const form = useForm<FormRange>({
    defaultValues: {
      startDate: startDate.toInputDateTimeLocal(),
      endDate: endDate.toInputDateTimeLocal(),
    },
    resolver: zodResolver(formRange),
  });

  return (
    <Popover open={isOpen}>
      <PopoverTrigger
        className="text-brand cursor-pointer border-none bg-transparent"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>Custom</span>
      </PopoverTrigger>
      <Transition
        as={Fragment}
        show={isOpen}
        enter="transition ease-out duration-100"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <PopoverContent asChild onClick={(e) => e.stopPropagation()}>
          <div className="flex flex-row items-center justify-center gap-2 rounded-md border border-solid border-gray-200 bg-white px-4 py-1 shadow-lg">
            <form
              className="flex flex-row items-center justify-center gap-2"
              onSubmit={form.handleSubmit((data) => {
                setIsOpen(false);
                onApply(data.startDate, data.endDate);
              })}
            >
              <Controller
                name="startDate"
                control={form.control}
                render={({ field, fieldState }) => (
                  <TextField
                    ref={field.ref}
                    type="datetime-local"
                    margin="dense"
                    fieldSize="small"
                    value={field.value}
                    invalid={!!fieldState.error}
                    helperText={fieldState.error?.message ?? ""}
                    name={field.name}
                    className={clsx(
                      "text-brand border-none bg-transparent font-medium",
                      "focus:appearance-none focus:rounded-md focus:outline-none",
                      "focus:border-brand-500 focus:border-2 focus:border-solid",
                    )}
                    onBlur={field.onBlur}
                    onChange={(value) => {
                      form.setValue("changedField", "startDate");
                      field.onChange(value);
                    }}
                  />
                )}
              />

              <ArrowRightIcon className="stroke-brand-500 h-4 w-4 stroke-2" />
              <Controller
                name="endDate"
                control={form.control}
                render={({ field, fieldState }) => (
                  <TextField
                    ref={field.ref}
                    margin="dense"
                    type="datetime-local"
                    disabled={!startDate}
                    fieldSize="small"
                    value={field.value}
                    invalid={!!fieldState.error}
                    helperText={fieldState.error?.message ?? ""}
                    name={field.name}
                    className={clsx(
                      "text-brand border-none bg-transparent font-medium",
                      "focus:appearance-none focus:rounded-md focus:outline-none",
                      "focus:border-brand-500 focus:border-2 focus:border-solid",
                    )}
                    onBlur={field.onBlur}
                    onChange={(value) => {
                      form.setValue("changedField", "endDate");
                      field.onChange(value);
                    }}
                  />
                )}
              />
              <Button type="submit" size="small" className="ml-2 min-w-[100px]">
                Apply
              </Button>
            </form>
          </div>
        </PopoverContent>
      </Transition>
    </Popover>
  );
}
