import { ArrowLongLeftIcon } from "@heroicons/react/24/solid";
import Link from "next/link";
import { Suspense } from "react";

export default function EquipmentEditLayout(props: {
  children: React.ReactNode;
  photos: React.ReactNode;
  insights: React.ReactNode;
  device: React.ReactNode;
}) {
  const { children, photos, device, insights } = props;

  return (
    <div className="grid gap-4">
      <div className="flex items-center">
        <Link href="/equipment" className="m-0 p-0">
          <ArrowLongLeftIcon className="text-brand mt-2 h-10 w-10 leading-none" />
        </Link>
        <h1 className="leading-1 my-0 ml-4 text-5xl font-bold">
          Equipment Profile
        </h1>
      </div>
      <div className="text-right" id="equipment-save-button" />
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-8">{children}</div>
        <div className="col-span-4 gap-4 space-y-4">
          <Suspense fallback={<div>Loading...</div>}>{photos}</Suspense>
          <Suspense fallback={<div>Loading...</div>}>{device}</Suspense>
          <Suspense fallback={<div>Loading...</div>}>{insights}</Suspense>
        </div>
      </div>
    </div>
  );
}
