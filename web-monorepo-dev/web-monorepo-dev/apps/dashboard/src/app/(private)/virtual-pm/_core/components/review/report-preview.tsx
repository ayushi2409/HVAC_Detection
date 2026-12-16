"use client";

import PDFViewer, {
  DocumentManagerPlugin,
  ZoomPlugin,
} from "@embedpdf/react-pdf-viewer";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { VirtualPMQueryKeys } from "../../queries/queryKeys";
import { VirtualPMService } from "../../services/client";

interface ReportPreviewProps {
  sessionId: string;
}

export function ReportPreview({ sessionId }: ReportPreviewProps) {
  const {
    data: blob,
    isError,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: VirtualPMQueryKeys.equipmentReport(sessionId, ""),
    queryFn: () =>
      VirtualPMService.getSessionVpmPdfBlob({
        sessionId,
      }),
    staleTime: 5 * 60 * 1000,
  });

  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      setPdfUrl(null);

      return;
    }

    const url = URL.createObjectURL(blob);

    setPdfUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [blob]);

  if (isLoading || isFetching) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gray-50 p-8 text-center">
        <div className="max-w-md">
          <p className="animate-pulse text-lg font-semibold text-gray-900">
            Generating preview...
          </p>
        </div>
      </div>
    );
  }

  if (isError || !pdfUrl) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gray-50 p-8 text-center">
        <div className="max-w-md">
          <p className="text-lg font-semibold text-gray-900">
            Oops! Failed to load preview
          </p>
          <p className="mt-2 text-sm text-gray-600">
            We couldn&apos;t generate the report preview at this moment. You can
            still try to export or go back to make changes.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="h-full w-full"
      style={{ height: "100%", width: "100%", display: "block" }}
    >
      <PDFViewer
        key={pdfUrl}
        style={{ width: "100%", height: "100%" }}
        config={{
          src: pdfUrl,
          theme: {
            preference: "light",
          },
          ui: {
            schema: {
              id: "clean-preview",
              version: "1",
              toolbars: {},
              menus: {},
              sidebars: {},
              modals: {},
              selectionMenus: {},
            },
          },
        }}
        onReady={(registry) => {
          registry.pluginsReady().then(() => {
            const zoom = (registry.getPlugin("zoom") as ZoomPlugin)?.provides();
            const docManager = (
              registry.getPlugin(
                "document-manager",
              ) as typeof DocumentManagerPlugin
            )?.provides();

            const refreshZoom = () => {
              setTimeout(() => {
                if (zoom) {
                  zoom.requestZoom("fit-page");
                }
                window.dispatchEvent(new Event("resize"));
              }, 250);
            };

            refreshZoom();

            if (docManager) {
              if (
                typeof docManager.onDocumentOpened?.addListener === "function"
              ) {
                docManager.onDocumentOpened?.addListener?.(() => {
                  refreshZoom();
                });
              }
              if (
                typeof docManager.onActiveDocumentChanged?.addListener ===
                "function"
              ) {
                docManager.onActiveDocumentChanged?.addListener?.(() => {
                  refreshZoom();
                });
              }
            }
          });
        }}
      />
    </div>
  );
}
