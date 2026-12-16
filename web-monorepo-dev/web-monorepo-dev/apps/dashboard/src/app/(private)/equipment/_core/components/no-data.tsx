"use client";

import { Button, EquipmentIcon } from "@nclarity/ui";
import { Avatar } from "@mui/material";
import Link from "next/link";

export function NoEquipment() {
  return (
    <div className="min-h-app grid place-content-center">
      <div className="flex w-[45vw] max-w-lg flex-col items-center justify-center rounded-md bg-white p-8 shadow-md">
        <Avatar classes={{ root: "w-36 h-36 bg-neutral-100" }}>
          <EquipmentIcon className="h-14 w-14" color="primary" />
        </Avatar>
        <div className="text-center">
          <h1 className="text-brand my-12 text-xl font-bold">
            No equipment added yet
          </h1>
          <Button
            // @ts-expect-error - fix types for button
            as={Link}
            size="medium"
            className="min-w-[250px] no-underline"
            href="/equipment/add"
          >
            Add Equipment
          </Button>
        </div>
      </div>
    </div>
  );
}
