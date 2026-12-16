"use client";

import { Button } from "@nclarity/ui";
import { PlusIcon } from "@heroicons/react/24/solid";
import { useRouter } from "next/navigation";

export function AddAccount() {
  const router = useRouter();

  return (
    <Button onClick={() => router.push("/accounts/new")}>
      <PlusIcon className="h-6 w-6" /> Add Corporate
    </Button>
  );
}
