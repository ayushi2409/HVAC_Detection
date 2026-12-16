"use client";

import { Dialog, DialogContent } from "@nclarity/ui";
import { DateTime } from "luxon";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  buildRawDataQueryString,
  resolveInitialRawDataAnchor,
  type RawDataAnchor,
} from "../../utils/rawDataSearchParams";
import { RawDataDialog } from "./raw-data-dialog";

export type RawDataModalProps = {
  deviceId: string;
  deviceTypeName: string;
  gatewayId: string | null;
  initialTo: string | null;
  closeHref: string | null;
};

export function RawDataModal({
  deviceId,
  deviceTypeName,
  gatewayId,
  initialTo,
  closeHref,
}: RawDataModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [anchor, setAnchor] = useState<RawDataAnchor>(() =>
    resolveInitialRawDataAnchor({ to: initialTo }),
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  function syncUrl(nextAnchor: RawDataAnchor) {
    const qs = buildRawDataQueryString({
      to: nextAnchor.pinned ? nextAnchor.to : null,
    });

    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function handleClose() {
    if (closeHref) {
      router.replace(closeHref, { scroll: false });
    } else {
      router.back();
    }
  }

  function handleAnchorChange(to: string) {
    const nextAnchor: RawDataAnchor = { to, pinned: true };

    setAnchor(nextAnchor);
    syncUrl(nextAnchor);
  }

  function handleBackToLatest() {
    const nextAnchor: RawDataAnchor = {
      to: DateTime.utc().toISO() as string,
      pinned: false,
    };

    setAnchor(nextAnchor);
    syncUrl(nextAnchor);
  }

  if (!mounted) return null;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent className="my-4 flex max-h-[90vh] max-w-screen-xl flex-col overflow-y-hidden p-0">
        <RawDataDialog
          deviceId={deviceId}
          deviceTypeName={deviceTypeName}
          gatewayId={gatewayId}
          anchor={anchor}
          onAnchorChange={handleAnchorChange}
          onBackToLatest={handleBackToLatest}
          onClose={handleClose}
        />
      </DialogContent>
    </Dialog>
  );
}
