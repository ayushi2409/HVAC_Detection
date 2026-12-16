"use client";

import dynamic from "next/dynamic";

const BuildingAddress = dynamic(
  () => import("./address").then((mod) => mod.BuildingAddress),
  { ssr: false },
);

export function BuildingAddressSection() {
  return (
    <div>
      <p className="mb-3 text-xs text-gray-500">Address</p>
      <BuildingAddress />
    </div>
  );
}
