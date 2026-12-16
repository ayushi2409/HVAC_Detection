import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Column } from "@tanstack/react-table";
import clsx from "clsx";

import { CheckboxField } from "../checkbox/component";
import { DragHandleIcon } from "../icons/HandelDrag";

export function DraggableListItem<TData>({
  column,
}: {
  column: Column<TData>;
}) {
  const enableDrag = column?.columnDef.meta?.enableDrag ?? false;

  const { attributes, setNodeRef, listeners, transform, transition } =
    useSortable({
      id: enableDrag ? column.id : "",
      disabled: !enableDrag,
    });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: 100,
  };

  return (
    <li
      ref={enableDrag ? setNodeRef : null}
      key={column.id}
      style={enableDrag ? style : undefined}
      className={clsx(
        "mt-4 flex w-full flex-row items-center justify-between gap-4",
        "active:outline-brand group list-none capitalize transition-opacity duration-300 ease-in-out active:outline-1",
      )}
    >
      <CheckboxField
        defaultChecked={column?.getIsVisible()}
        disabled={!column?.getCanHide()}
        name={column?.id}
        value={column?.id}
        label={column.id}
        onCheckedChange={() => column?.toggleVisibility()}
      />
      {enableDrag ? (
        <span className="h-5 w-5" {...listeners} {...attributes}>
          <DragHandleIcon className="h-5 w-5 cursor-grab fill-black opacity-0 transition-opacity group-hover:opacity-100" />
        </span>
      ) : null}
    </li>
  );
}
