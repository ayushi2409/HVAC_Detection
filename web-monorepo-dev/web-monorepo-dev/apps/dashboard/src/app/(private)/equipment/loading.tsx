import { Button } from "@nclarity/ui";
import Link from "next/link";

export default function LoadingEquipment() {
  return (
    <div className="grid gap-2">
      <div className="flex justify-between">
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
      <div className="grid w-full animate-pulse place-items-center">
        <div className="h-[45vh] w-full rounded-md bg-gray-200" />
      </div>
    </div>
  );
}
