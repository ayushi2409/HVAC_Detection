"use client";

import { CustomersIcon } from "@nclarity/ui";
import { Avatar } from "@mui/material";
import { useRouter } from "next/navigation";

import Button from "../../../components/common/Button";

export function NoCustomers() {
  const router = useRouter();

  return (
    <div className="min-h-app grid place-content-center">
      <div className="flex w-[45vw] max-w-lg flex-col items-center justify-center rounded-md bg-white p-8 shadow-md">
        <Avatar classes={{ root: "w-36 h-36 bg-neutral-100" }}>
          <CustomersIcon className="h-14 w-14" color="primary" />
        </Avatar>
        <div className="text-center">
          <h1 className="text-brand my-12 text-xl font-bold">
            No customers added yet
          </h1>
          <Button
            size="large"
            classes={{ root: "min-w-[250px]" }}
            onClick={() => router.push("/customers/add")}
          >
            Add Customer
          </Button>
        </div>
      </div>
    </div>
  );
}
