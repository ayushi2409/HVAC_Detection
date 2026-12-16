import { Button } from "@nclarity/ui";
import { Metadata } from "next";

import { BuildingTable } from "./_core/components/table";

export const metadata: Metadata = {
  title: "Buildings - nClarity",
  description: "List the buildings associated to your account.",
};

export default function BuildingsPage() {
  return (
    <main>
      <div className="flex items-center justify-between">
        <h1 className="m-0 text-5xl font-bold text-black/80">Buildings</h1>
        <Button
          // @ts-expect-error - fix types for button
          as="a"
          href="/buildings/add"
          className="max-h-11 min-w-[250px] no-underline"
        >
          Add Building
        </Button>
      </div>
      <BuildingTable />
    </main>
  );
}
