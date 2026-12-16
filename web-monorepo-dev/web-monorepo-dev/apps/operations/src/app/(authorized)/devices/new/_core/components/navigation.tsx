"use client";

import { Button } from "@nclarity/ui";
import { ChevronRightIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { useRouter } from "next/navigation";
import { Fragment } from "react";

import { useAddDeviceBoundStore } from "@/app/(authorized)/devices/new/_core/store";

export function FormNavigation(props: {
  previousStep?: string;
  isLastStep?: boolean;
}) {
  const { previousStep, isLastStep } = props;
  const router = useRouter();
  const { setStep } = useAddDeviceBoundStore((state) => ({
    setStep: state.setLocation,
  }));

  const onPrevClick = () => {
    if (!previousStep) {
      router.back();

      return;
    }

    setStep(previousStep);
  };

  return (
    <Fragment>
      <Button variant="outlined" onClick={onPrevClick}>
        <XMarkIcon className="h-6 w-6" />
        Cancel
      </Button>
      <Button type="submit" disabled={isLastStep}>
        Next <ChevronRightIcon className="h-6 w-6" />
      </Button>
    </Fragment>
  );
}
