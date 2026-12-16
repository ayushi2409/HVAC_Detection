import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";
import { useRef } from "react";

import { VirtualPMService } from "../services/client";
import { resetExportList } from "../store/use-export-list";

export function useVpmPdfReportMutation(onSuccessCallback?: () => void) {
  const toastId = useRef<string | number>("");

  return useMutation({
    mutationKey: ["vpm-pdf-report"],
    mutationFn: ({
      buildingId,
      exportRequestId,
    }: {
      buildingId: string;
      exportRequestId: string;
    }) =>
      VirtualPMService.getVpmPdfReportV2({
        buildingId: buildingId,
        exportRequestId: exportRequestId,
      }),
    onMutate: () => {
      toastId.current = toast.loading("Generating PDF Report");
    },
    onSuccess: () => {
      toast.success("PDF Report generated successfully", {
        id: toastId.current,
      });

      resetExportList();
      onSuccessCallback?.();
    },
    onError: () => {
      toast.error("Failed to generate PDF Report", {
        id: toastId.current,
      });
    },
  });
}
