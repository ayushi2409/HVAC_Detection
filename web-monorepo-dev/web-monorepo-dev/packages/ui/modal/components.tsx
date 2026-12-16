"use client";

import { ChevronLeftIcon, XMarkIcon } from "@heroicons/react/24/solid";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import React from "react";
import { twMerge } from "tailwind-merge";

import { Button } from "../button/component";
import { IconButton } from "../button/icon";
import { cn } from "../utils";

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogTitle = DialogPrimitive.Title;

const DialogClose = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Close>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Close> & {
    variant?: "icon" | "text";
    children?: React.ReactNode;
  }
>(({ variant = "icon", children, ...props }, ref) => (
  <DialogPrimitive.Close ref={ref} asChild {...props}>
    {variant === "icon" ? (
      <IconButton aria-label="close" variant="outlined">
        <XMarkIcon className="h-6 w-6" />
      </IconButton>
    ) : (
      <Button aria-label="close" variant="outlined">
        {children || "Cancel"}
      </Button>
    )}
  </DialogPrimitive.Close>
));

DialogClose.displayName = "DialogClose";

const DialogContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(function DialogContent({ className, children, ...props }, ref) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 fixed inset-0 z-[calc(theme(zIndex[50])+1)] bg-black bg-opacity-50 duration-200" />
      <DialogPrimitive.Content
        ref={ref}
        data-testid="dialog-content"
        {...props}
        className={twMerge(
          // Use h-fit, not max-h-min. Firefox ignores a min-content
          // max-height on an absolute box with both insets set.
          "fixed inset-0 z-[calc(theme(zIndex[50])+2)] m-auto h-fit max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-md bg-white",
          "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95 duration-200",
          className,
        )}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
});

DialogContent.displayName = DialogPrimitive.Content.displayName;

const SheetContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(function SheetContent({ className, children, ...props }, ref) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 fixed inset-0 z-[calc(theme(zIndex[50])+1)] bg-black bg-opacity-50 duration-200" />
      <div className="fixed inset-y-4 right-[3px] z-[calc(theme(zIndex[50])+2)] flex items-start gap-6 pt-4">
        <DialogPrimitive.Close asChild>
          <IconButton
            aria-label="close"
            variant="outlined"
            className="text-white data-[hover]:bg-white/10"
          >
            <XMarkIcon className="h-6 w-6" />
          </IconButton>
        </DialogPrimitive.Close>
        <DialogPrimitive.Content
          ref={ref}
          data-testid="sheet-content"
          {...props}
          className={twMerge(
            "relative h-full w-[392px] overflow-y-auto rounded-lg bg-white shadow-xl",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right duration-200",
            className,
          )}
        >
          {children}
        </DialogPrimitive.Content>
      </div>
    </DialogPrimitive.Portal>
  );
});

SheetContent.displayName = "SheetContent";

type SheetPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
  hideTitleBorder?: boolean;
  titleAction?: React.ReactNode;
  subtitle?: React.ReactNode;
  onBack?: () => void;
  onContentRef?: (node: HTMLDivElement | null) => void;
  overlay?: React.ReactNode;
};

function SheetPanel({
  open,
  onOpenChange,
  title,
  children,
  hideTitleBorder = false,
  titleAction,
  subtitle,
  onBack,
  onContentRef,
  overlay,
}: SheetPanelProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetContent ref={onContentRef}>
        <div
          className={twMerge(
            "sticky top-0 z-10 flex items-center gap-2 border-0 border-b border-solid border-gray-200 bg-white py-2 pl-1 pr-4",
            hideTitleBorder && "border-b-0",
          )}
        >
          <IconButton
            aria-label="Back"
            variant="outlined"
            className="h-7 w-7 border-0 p-0 shadow-none"
            onClick={onBack ?? (() => onOpenChange(false))}
          >
            <ChevronLeftIcon className="h-5 w-5 text-gray-700" />
          </IconButton>
          <div className="flex-1">
            <DialogTitle className="m-0 text-base font-semibold text-gray-700">
              {title}
            </DialogTitle>
            {subtitle ? (
              <p className="m-0 text-xs text-gray-500">{subtitle}</p>
            ) : null}
          </div>
          {titleAction}
        </div>
        {children}
        {overlay ? (
          <div className="absolute inset-0 z-20">{overlay}</div>
        ) : null}
      </SheetContent>
    </Dialog>
  );
}

const DialogPortal = DialogPrimitive.Portal;

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    data-testid="dialog-overlay"
    className={cn(
      "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0  fixed inset-0 z-50 bg-black/80",
      className,
    )}
    {...props}
  />
));

DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const DialogHeader = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(
  (
    { className, children, ...props }: React.HTMLAttributes<HTMLDivElement>,
    ref,
  ) => (
    <div
      ref={ref}
      data-testid="dialog-header"
      className={cn(
        "flex items-center justify-between bg-gray-100 px-4 py-2",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col space-y-1.5 text-center sm:text-left">
        {children}
      </div>
      <DialogClose />
    </div>
  ),
);

DialogHeader.displayName = "DialogHeader";

function DialogFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
        className,
      )}
      {...props}
    />
  );
}

DialogFooter.displayName = "DialogFooter";

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <div className={twMerge("p-6", className)}>
    <DialogPrimitive.Description ref={ref} asChild {...props} />
  </div>
));

DialogDescription.displayName = DialogPrimitive.Description.displayName;

const DialogContentPrimitive = DialogPrimitive.Content;

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogContentPrimitive,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  SheetContent,
  SheetPanel,
};
