"use client";

import { Button, TextField, Textarea } from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { ChevronDownIcon } from "@heroicons/react/24/solid";
import clsx from "classnames";
import { useEffect } from "react";
import { Controller, FormProvider } from "react-hook-form";

import { useRepairTaskForm } from "../../../../hooks/use-repair-task-form";
import { RepairFormDirtySubscriber } from "../repair-form-dirty-subscriber";
import { LlmDescriptionButton } from "../shared/llm-description-button";
import { PanelHeader } from "../shared/panel-header";
import { FlagChip } from "./flag-chip";

type EquipmentItem = {
  id: string;
  name: string;
};

type RepairTaskFormProps = {
  sessionId: string;
  equipment: EquipmentItem[];
};

export function RepairTaskForm({ sessionId, equipment }: RepairTaskFormProps) {
  const {
    form,
    onSubmit,
    onCancel,
    isEditing,
    isSubmitting,
    headerSubtitle,
    equipmentId,
    selectedRepairId,
    backToList,
    flagOptions,
    noFlagsAvailable,
    flags,
    snapshotData,
    snapshotNumber,
    inUseSnapshotNumber,
    measures,
  } = useRepairTaskForm(sessionId, equipment);

  useEffect(() => {
    if (!selectedRepairId) {
      backToList();
    }
  }, [selectedRepairId, backToList]);

  if (!selectedRepairId) {
    return null;
  }

  return (
    <FormProvider {...form}>
      <div className="flex flex-col">
        <RepairFormDirtySubscriber />
        <PanelHeader
          title={isEditing ? "Edit Repair Task" : "Create Repair Task"}
          subtitle={headerSubtitle || undefined}
          onBack={onCancel}
        />

        <form className="flex flex-col gap-4 p-4" onSubmit={onSubmit}>
          <div className="flex flex-col gap-1">
            <Controller
              control={form.control}
              name="title"
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  isFullWidth
                  label="Task Title"
                  id="task-title"
                  fieldSize="small"
                  className="m-0"
                  invalid={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  LabelProps={{
                    className:
                      "static mb-2 bg-transparent px-0 text-sm font-medium text-gray-700",
                  }}
                />
              )}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="relevant-flags"
              className="mb-2 text-sm font-medium text-gray-700"
            >
              Relevant Flags
              {inUseSnapshotNumber !== null
                ? ` (from snapshot ${inUseSnapshotNumber})`
                : ""}
            </label>
            <Controller
              control={form.control}
              name="flagIds"
              render={({ field, fieldState }) => {
                const selected = field.value ?? [];
                const selectedItems = selected.map((id) => ({
                  id,
                  label: flagOptions.find((o) => o.value === id)?.label ?? id,
                  flag: flags.find((f) => f.id === id),
                }));
                const toggle = (value: string) => {
                  if (selected.includes(value)) {
                    field.onChange(selected.filter((v) => v !== value));
                  } else {
                    field.onChange([...selected, value]);
                  }
                };
                const placeholder = noFlagsAvailable
                  ? "No flagged values available"
                  : "Select flags";

                return (
                  <div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          id="relevant-flags"
                          disabled={noFlagsAvailable}
                          className={clsx(
                            "flex w-full items-center justify-between rounded-md border-0 bg-white px-3 py-2 text-sm shadow-sm outline-none ring-1 ring-inset transition-shadow",
                            fieldState.error
                              ? "ring-red-500 data-[state=open]:ring-red-500"
                              : "focus-visible:ring-brand data-[state=open]:ring-brand ring-gray-300 hover:ring-gray-400 focus-visible:ring-2 focus-visible:ring-inset data-[state=open]:ring-2 data-[state=open]:ring-inset",
                            noFlagsAvailable &&
                              "cursor-not-allowed opacity-50 hover:ring-gray-300",
                          )}
                        >
                          <span
                            className={clsx(
                              selected.length === 0
                                ? "text-gray-400"
                                : "text-gray-900",
                            )}
                          >
                            {selected.length === 0
                              ? placeholder
                              : `${selected.length} ${
                                  selected.length === 1 ? "Flag" : "Flags"
                                } Selected`}
                          </span>
                          <ChevronDownIcon className="h-4 w-4 text-gray-500" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="start"
                        className="w-[var(--radix-dropdown-menu-trigger-width)]"
                      >
                        {flagOptions.length === 0 ? (
                          <div className="px-2 py-1.5 text-sm text-gray-400">
                            No options
                          </div>
                        ) : (
                          flagOptions.map((option) => (
                            <DropdownMenuCheckboxItem
                              key={option.value}
                              className="!text-sm"
                              checked={selected.includes(option.value)}
                              onCheckedChange={() => toggle(option.value)}
                              onSelect={(e) => e.preventDefault()}
                            >
                              {option.label}
                            </DropdownMenuCheckboxItem>
                          ))
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>

                    {fieldState.error || noFlagsAvailable ? (
                      <p
                        className={clsx(
                          "mt-1 text-xs",
                          fieldState.error ? "text-red-500" : "text-gray-500",
                        )}
                      >
                        {fieldState.error?.message ??
                          "Flag a value on a snapshot to add it here"}
                      </p>
                    ) : null}

                    {selectedItems.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedItems.map((item) => (
                          <FlagChip
                            key={item.id}
                            label={item.label}
                            flag={item.flag}
                            snapshot={snapshotData}
                            snapshotNumber={snapshotNumber}
                            measures={measures}
                          />
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <Controller
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <Textarea
                  {...field}
                  id="task-description"
                  rows={5}
                  margin="dense"
                  label="Description"
                  className="text-sm"
                  invalid={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  labelTrailing={
                    <LlmDescriptionButton
                      sessionId={sessionId}
                      title={form.watch("title")}
                      equipmentId={equipmentId}
                      flagIds={form.watch("flagIds") ?? []}
                      description={form.watch("description") ?? ""}
                      onSuccess={(text: string) =>
                        form.setValue("description", text)
                      }
                    />
                  }
                />
              )}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              disabled={isSubmitting}
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button type="submit" variant="filled" isLoading={isSubmitting}>
              {isEditing ? "Update Task" : "Create Task"}
            </Button>
          </div>
        </form>
      </div>
    </FormProvider>
  );
}
