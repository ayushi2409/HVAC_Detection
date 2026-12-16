"use client";

import {
  Button,
  SelectField,
  SelectItem,
  TextField,
  Textarea,
} from "@nclarity/ui";
import { BroadcastMessage } from "@nclarityai/contracts";
import { useRouter } from "next/navigation";
import { Fragment, useEffect } from "react";
import { Controller, useWatch } from "react-hook-form";

import { useBroadcastMessage } from "../hooks/useMessage";
import { useShowMessagePreviewStore } from "../store";
import { BroadcastMessageFormValues } from "../validations/messageSchema";
import { MessagePreview } from "./messagePreview";

export function BroadcastMessageForm({
  message,
}: {
  message?: BroadcastMessage;
}) {
  const { form, onSubmit } = useBroadcastMessage(message);
  const watchedFields = useWatch<BroadcastMessageFormValues>({
    control: form.control,
  });
  const router = useRouter();

  useEffect(() => {
    useShowMessagePreviewStore.setState({
      shouldShow: true,
      message: watchedFields,
    });
  }, [watchedFields]);

  return (
    <Fragment>
      <section className="mb-4 rounded-md border border-gray-200 bg-white p-6 shadow-md">
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-5">
            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <TextField
                  ref={field.ref}
                  type="text"
                  label="Title"
                  className="col-span-1"
                  fieldSize="small"
                  invalid={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  value={field.value as string}
                  name={field.name}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
            <Controller
              name="severity"
              control={form.control}
              render={({ field, fieldState }) => (
                <SelectField
                  ref={field.ref}
                  label="Severity"
                  name={field.name}
                  className="col-span-1"
                  value={field.value}
                  fieldSize="small"
                  invalid={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                >
                  <SelectItem value="Info">Info</SelectItem>
                  <SelectItem value="Warning">Warning</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                </SelectField>
              )}
            />
            <Controller
              name="channel"
              control={form.control}
              render={({ field, fieldState }) => (
                <SelectField
                  ref={field.ref}
                  label="Channel"
                  name={field.name}
                  className="col-span-1"
                  value={field.value}
                  fieldSize="small"
                  invalid={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                >
                  <SelectItem value="Mobile">Mobile</SelectItem>
                  <SelectItem value="Web">Web</SelectItem>
                  <SelectItem value="MobileAndWeb">All</SelectItem>
                </SelectField>
              )}
            />
            <Controller
              name="scheduleStartAt"
              control={form.control}
              render={({ field, fieldState }) => (
                <TextField
                  ref={field.ref}
                  label="Start Date"
                  name={field.name}
                  type="date"
                  className="col-span-1"
                  fieldSize="small"
                  invalid={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
            <Controller
              name="scheduleEndAt"
              control={form.control}
              render={({ field, fieldState }) => (
                <TextField
                  ref={field.ref}
                  label="End Date"
                  name={field.name}
                  type="date"
                  className="col-span-1"
                  fieldSize="small"
                  invalid={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
            <Controller
              name="message"
              control={form.control}
              render={({ field, fieldState }) => (
                <Textarea
                  ref={field.ref}
                  label="Message"
                  name={field.name}
                  className="col-span-5"
                  invalid={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outlined"
              onClick={() => {
                router.back();
                useShowMessagePreviewStore.setState({
                  shouldShow: false,
                  message: null,
                });
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="filled">
              Submit
            </Button>
          </div>
        </form>
      </section>
      <MessagePreview isAdding />
    </Fragment>
  );
}
