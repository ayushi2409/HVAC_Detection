"use client";

import { Banner } from "@nclarity/ui/banner/components";
import { BroadcastMessage } from "@nclarityai/contracts";
import { useEffect } from "react";

function getBannerVariant(
  severity: string,
): "default" | "success" | "error" | "warning" | "info" {
  if (severity === "Urgent") return "error";
  if (severity === "Warning") return "warning";
  if (severity === "Info") return "info";

  return "default";
}

export function MessagePreview({ message }: { message?: BroadcastMessage[] }) {
  const messages = message ?? [];

  useEffect(() => {
    const updateBroadcastHeight = () => {
      const messages = document.getElementById("broadcast-messages");

      if (messages) {
        const height = messages.offsetHeight;

        document.documentElement.style.setProperty(
          "--broadcast-message-height",
          `${height}px`,
        );
      }
    };

    const observer = new MutationObserver(() => {
      updateBroadcastHeight();
    });

    // Initial height calculation
    updateBroadcastHeight();

    observer.observe(document.body, {
      attributes: true,
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div id="broadcast-messages" className="sticky top-0 z-50 w-full">
      {messages.map((message) => {
        return (
          <Banner
            key={message.id}
            variant={getBannerVariant(message.severity || "info")}
            role="alert"
          >
            <div className="flex w-full flex-row items-center justify-between gap-2">
              <p className="m-0 block w-full pb-1 text-base font-semibold">
                {message.title}
              </p>
            </div>
            <p className="m-0 block w-full p-0 text-sm  font-medium">
              {message.message}
            </p>
          </Banner>
        );
      })}
    </div>
  );
}
