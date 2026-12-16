"use client";

import {
  Button,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from "@nclarity/ui";
import { ClipboardIcon } from "@heroicons/react/24/outline";
import { useMemo } from "react";

import type { RawTelemetryParseStatus } from "../../../../_core/services/client";

export type RawPayloadViewProps = {
  payloadText: string;
  parseStatus: RawTelemetryParseStatus;
};

export function formatPayloadText(payloadText: string): string | null {
  try {
    return JSON.stringify(JSON.parse(payloadText), null, 2);
  } catch {
    return null;
  }
}

const textBoxClassName =
  "max-h-64 overflow-auto rounded-md bg-gray-50 p-3 text-xs";

function PayloadTextBox({ text, label }: { text: string; label: string }) {
  return (
    <div
      role="textbox"
      aria-label={label}
      aria-multiline="true"
      aria-readonly="true"
      tabIndex={0}
      className={textBoxClassName}
    >
      <pre className="m-0 whitespace-pre-wrap break-words font-mono">
        {text}
      </pre>
    </div>
  );
}

function CopyButton({ payloadText }: { payloadText: string }) {
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(payloadText);
      toast.success("Copied payload to clipboard");
    } catch {
      toast.error("Could not copy to clipboard");
    }
  }

  return (
    <Button type="button" variant="outlined" size="small" onClick={handleCopy}>
      <ClipboardIcon className="h-4 w-4" />
      Copy
    </Button>
  );
}

export function RawPayloadView({
  payloadText,
  parseStatus,
}: RawPayloadViewProps) {
  const formatted = useMemo(
    () => (parseStatus === "unparsed" ? null : formatPayloadText(payloadText)),
    [payloadText, parseStatus],
  );

  return (
    <div className="flex flex-col gap-2">
      {parseStatus === "unparsed" ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="m-0 text-xs font-semibold text-amber-700">
              Could not be parsed as a document
            </p>
            <CopyButton payloadText={payloadText} />
          </div>
          <PayloadTextBox text={payloadText} label="Raw payload text" />
        </div>
      ) : (
        <Tabs defaultValue="formatted">
          <div className="flex items-center justify-between">
            <TabsList className="h-8 gap-1 bg-gray-100 p-1">
              <TabsTrigger
                value="formatted"
                className="h-6 rounded px-3 py-0 text-xs"
              >
                Formatted
              </TabsTrigger>
              <TabsTrigger
                value="exact"
                className="h-6 rounded px-3 py-0 text-xs"
              >
                Exact
              </TabsTrigger>
            </TabsList>
            <CopyButton payloadText={payloadText} />
          </div>
          <TabsContent value="formatted" className="mt-2">
            <PayloadTextBox
              text={formatted ?? payloadText}
              label="Formatted payload"
            />
          </TabsContent>
          <TabsContent value="exact" className="mt-2">
            <PayloadTextBox text={payloadText} label="Exact payload text" />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
