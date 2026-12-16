"use client";

import TextLink from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import { Editor, EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import clsx from "clsx";
import React, { Fragment, useId } from "react";

import {
  BoldIcon,
  ItalicIcon,
  OrderedListIcon,
  StrikeThroughIcon,
  UnorderedListIcon,
} from "../icons";
import { Toggle } from "../toggle/components";

const extensions = [
  StarterKit,
  TextAlign.configure({
    types: ["heading", "paragraph"],
  }),
  TextLink,
];

type WysiwygEditorProps = React.InputHTMLAttributes<HTMLInputElement> & {
  content: string;
  label?: string;
  isRequired?: boolean;
  helperText?: string;
  invalid?: boolean;
  onChange?: (content: string) => void;
};

export const WysiwygEditorField = React.forwardRef<
  HTMLDivElement,
  WysiwygEditorProps
>(function WysiwygEditor(props, ref) {
  const {
    content,
    label,
    isRequired,
    helperText,
    invalid,
    disabled,
    className,
    onBlur,
    onChange,
    onFocus,
  } = props;
  const editor = useEditor({
    extensions,
    content,
    injectCSS: false,
    autofocus: true,
    onBlur: ({ event }) => {
      if (onBlur) {
        onBlur(event as unknown as React.FocusEvent<HTMLInputElement>);
      }
    },
    onUpdate: ({ editor }) => {
      const contentText = editor.getText();
      const content = editor.getHTML();

      if (onChange) {
        onChange(contentText ? content : "");
      }
    },
    onFocus: ({ event }) => {
      if (onFocus) {
        onFocus(event as unknown as React.FocusEvent<HTMLInputElement>);
      }
    },
  });
  const id = useId();

  return (
    <Fragment>
      <div
        data-invalid={invalid ? "" : undefined}
        className={clsx(
          "rounded-md border border-solid border-gray-200 p-4",
          "relative mt-2 w-full shadow-sm",
          helperText ? "mb-2" : "mb-6",
          "[&>[data-slot=label]+[data-slot=control]]:mt-3",
          "[&>[data-slot=label]+[data-slot=description]]:mt-1",
          "[&>[data-slot=description]+[data-slot=control]]:mt-3",
          "[&>[data-slot=control]+[data-slot=description]]:mt-3",
          "[&>[data-slot=control]+[data-slot=error]]:mt-3",
          // Border
          "border-none",
          "ring-1 ring-inset ring-gray-300",
          "focus:ring-brand focus:ring-2 focus:ring-inset",
          "has-[div.ProseMirror-focused]:ring-brand has-[div.ProseMirror-focused]:ring-2 has-[div.ProseMirror-focused]:ring-inset",

          // hover styles
          "hover:ring-gray-400 dark:hover:ring-white/20",

          // Invalid state
          "data-[invalid]:ring-red-500 data-[invalid]:has-[div.ProseMirror-focused]:ring-red-500 data-[invalid]:dark:ring-red-500 data-[invalid]:data-[hover]:dark:ring-red-500",
          disabled && "opacity-50 hover:cursor-not-allowed",
          className,
        )}
      >
        {label ? (
          <label
            htmlFor={id}
            className={clsx(
              "absolute -top-2 left-2 inline-block bg-white px-2 text-sm font-normal",
              invalid ? "text-red-500 dark:text-red-500" : "text-inherit",
            )}
          >
            {label}
            {isRequired ? " *" : ""}
          </label>
        ) : null}
        <input name={id} type="hidden" />
        <EditorContent
          ref={ref as React.RefObject<HTMLDivElement>}
          editor={editor}
          className={clsx(
            "inset-0 mb-2 max-h-[500px] overflow-y-auto",
            "[&>.ProseMirror]:w-full focus:[&>.ProseMirror]:outline-none focus:[&>.ProseMirror]:ring-0",
            "focus:[&>.ProseMirror]:border-brand-500 [&>.ProseMirror]:min-h-52",
          )}
        />
        <Toolbar editor={editor!} />
      </div>
      {helperText ? (
        <p
          className={clsx(
            "mx-2 mb-4 mt-1",
            invalid ? "text-xs text-red-500" : "text-xs text-gray-500",
          )}
        >
          {helperText}
        </p>
      ) : null}
    </Fragment>
  );
});

function Toolbar(props: { editor: Editor }) {
  const { editor } = props;

  if (!editor) {
    return null;
  }

  return (
    <div className="flex items-center justify-center space-x-1 rounded-md border border-solid border-gray-200 px-4 py-1 shadow-lg">
      <Toggle
        aria-label="Toggle bold"
        pressed={editor.isActive("bold")}
        disabled={!editor.can().toggleBold()}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <BoldIcon className="h-4 w-4 stroke-2" />
      </Toggle>
      <Toggle
        aria-label="Toggle italic"
        pressed={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <ItalicIcon className="h-4 w-4 stroke-2" />
      </Toggle>
      <Toggle
        aria-label="Toggle Strike through"
        pressed={editor.isActive("strike")}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <StrikeThroughIcon className="h-4 w-4 stroke-2" />
      </Toggle>
      <span className="h-4 w-[2px] bg-gray-200" />
      <Toggle
        aria-label="Toggle Unordered List"
        pressed={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <UnorderedListIcon className="h-4 w-4 stroke-2" />
      </Toggle>
      <Toggle
        aria-label="Toggle Ordered List"
        pressed={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <OrderedListIcon className="h-4 w-4 stroke-2" />
      </Toggle>
      <span className="h-4 w-[2px] bg-gray-200" />
    </div>
  );
}
