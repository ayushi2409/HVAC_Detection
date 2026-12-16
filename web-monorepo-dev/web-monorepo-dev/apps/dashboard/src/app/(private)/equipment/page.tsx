import { Button } from "@nclarity/ui";
import { Metadata } from "next";
import Link from "next/link";

import { EquipmentList } from "@/app/(private)/equipment/_core/components/list";

export const metadata: Metadata = {
  title: "Equipment List - nClarity",
  description: "List all the equipment associated to your account.",
};

// No longer SSR-prefetches the full list (that was every equipment record
// for the corporate, defeating the point of a server-driven grid) — the
// grid requests its own first page client-side, and the empty state is
// AgTable's noDataElement, driven by that first page's result.
export default function EquipmentListPage() {
  return (
    <div className="space-x-0 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="m-0 text-5xl font-bold text-black/80">Equipment</h1>
        <Button
          className="max-h-11 min-w-[250px] no-underline"
          // @ts-expect-error - fix types for button
          as={Link}
          href="/equipment/add"
        >
          Add Equipment
        </Button>
      </div>
      <EquipmentList />
    </div>
  );
}
