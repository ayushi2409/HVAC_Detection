import {
  Appear,
  Button,
  CheckboxField,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  TextField,
  WysiwygEditorField,
} from "@nclarity/ui";
import { Controller } from "react-hook-form";

import { useUpdateNotes } from "../../hooks/useUpsertNotes";
import { useNotesModalStore } from "../../store";

export function AddNoteModal() {
  const { isOpen, note } = useNotesModalStore((state) => ({
    isOpen: state.isOpen,
    note: Boolean(state.note),
  }));
  const { form, onSubmit, onClose } = useUpdateNotes();

  return (
    <Dialog modal open={isOpen} onOpenChange={onClose}>
      <Appear open={isOpen}>
        <DialogContent className="flex w-full flex-col">
          <DialogHeader className="flex justify-between">
            <DialogTitle className="m-0 text-xl">
              {note ? "Edit Note" : "Add Note"}
            </DialogTitle>
          </DialogHeader>
          <DialogDescription className="max-h-[600px] overflow-y-auto">
            <form
              noValidate
              autoComplete="off"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <Controller
                name="title"
                control={form.control}
                render={({ field, fieldState, formState }) => (
                  <TextField
                    ref={field.ref}
                    isRequired
                    isFullWidth
                    label="Title"
                    className="w-full"
                    name={field.name}
                    value={field.value ?? formState.defaultValues?.title}
                    invalid={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    onChange={field.onChange}
                  />
                )}
              />
              <Controller
                name="content"
                control={form.control}
                render={({ field, fieldState, formState }) => (
                  <WysiwygEditorField
                    ref={field.ref}
                    isRequired
                    label="Content"
                    className="w-full"
                    name={field.name}
                    value={field.value ?? formState.defaultValues?.content}
                    invalid={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    content={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <Controller
                control={form.control}
                name="isPinned"
                render={({ field, fieldState }) => (
                  <CheckboxField
                    ref={field.ref}
                    isFullWidth
                    name={field.name}
                    checked={field.value}
                    invalid={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    label="Pin Note"
                    onCheckedChange={field.onChange}
                  />
                )}
              />
              <div className="mt-4 flex w-full justify-end gap-4">
                <Button
                  type="reset"
                  className="text-sm"
                  variant="outlined"
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button type="submit" className="text-sm">
                  Save
                </Button>
              </div>
            </form>
          </DialogDescription>
        </DialogContent>
      </Appear>
    </Dialog>
  );
}
