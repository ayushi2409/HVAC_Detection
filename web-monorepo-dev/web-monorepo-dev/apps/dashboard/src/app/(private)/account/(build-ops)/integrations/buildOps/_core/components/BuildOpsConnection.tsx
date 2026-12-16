"use client";

import { Button, Dialog, DialogContentPrimitive } from "@nclarity/ui";
import { KeyIcon, LinkIcon } from "@heroicons/react/24/outline";
import { useState } from "react";

import BuildOpsAuth from "./BuildOpsAuth";
import { BuildingMapping } from "./building-mapping";
import { BuildOpsSuccess } from "./success";

type BuildOpsConnectionCardProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function BuildOpsConnection({
  open,
  onOpenChange,
}: BuildOpsConnectionCardProps) {
  const [activeStep, setActiveStep] = useState(0);

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen) {
      setActiveStep(0);
    }
    onOpenChange(isOpen);
  }

  function handleAuthSuccess() {
    setActiveStep(1);
  }

  const mappingIconColors: Record<number, string> = {
    0: "text-zinc-400",
    1: "text-white",
    2: "text-green-700",
  };
  const mappingLabelColors: Record<number, string> = {
    0: "text-zinc-500",
    1: "text-brand-500",
    2: "text-green-700",
  };
  const mappingIconColor = mappingIconColors[activeStep] ?? "text-zinc-400";
  const mappingLabelColor = mappingLabelColors[activeStep] ?? "text-zinc-500";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContentPrimitive
        className="fixed inset-0 z-50 h-screen w-screen max-w-none overflow-auto bg-zinc-100 p-0"
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <div className="relative flex items-center justify-center gap-4 bg-white">
          <div className="auth-step flex items-center gap-1">
            <div
              className={`icon h-6 w-6 rounded-full ${
                activeStep === 0 ? "bg-brand-500" : ""
              }`}
            >
              <KeyIcon
                className={`p-1 ${
                  activeStep === 0 ? "text-white" : "text-green-700"
                }`}
              />
            </div>
            <p
              className={`after:ml-4 after:text-lg after:font-bold after:tracking-[3px] after:text-zinc-400 after:content-['-----'] ${
                activeStep === 0 ? "text-brand-500" : "text-green-700"
              }`}
            >
              Connection Details
            </p>
          </div>
          <div className="mapping-step flex items-center gap-1">
            <div
              className={`icon h-6 w-6 rounded-full ${
                activeStep === 1 ? "bg-brand-500" : ""
              }`}
            >
              <LinkIcon className={`p-1 ${mappingIconColor}`} />
            </div>
            <p className={mappingLabelColor}>Map Buildings & Equipments</p>
          </div>
          {activeStep === 1 ? (
            <Button
              variant="outlined"
              size="small"
              className="absolute right-4"
              onClick={() => setActiveStep(2)}
            >
              Skip for Now
            </Button>
          ) : null}
        </div>

        {activeStep === 0 ? (
          <BuildOpsAuth
            onAuthSuccess={handleAuthSuccess}
            onCancel={() => onOpenChange(false)}
          />
        ) : null}
        {activeStep === 1 ? (
          <BuildingMapping onComplete={() => setActiveStep(2)} />
        ) : null}
        {activeStep === 2 ? <BuildOpsSuccess /> : null}
      </DialogContentPrimitive>
    </Dialog>
  );
}
