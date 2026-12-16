"use server";

import { ArrowLongLeftIcon } from "@heroicons/react/24/solid";
import Link from "next/link";

import { SsrEquipmentService } from "@/app/(private)/equipment/_core/service.ssr";

export default async function PageTitle(props: {
  params: {
    equipmentId: string;
  };
}) {
  const { params } = props;

  const equipment = await SsrEquipmentService.getEquipmentById(
    params.equipmentId,
  );
  const name = equipment.profile?.data?.equipmentInfo?.System?.Name ?? "";

  return (
    <div className="mb-6 flex items-center">
      <Link href=".." className="m-0 p-0">
        <ArrowLongLeftIcon className="text-brand mt-2 h-10 w-10 leading-none" />
      </Link>
      <h1 className="leading-1 my-0 ml-4 text-5xl font-bold">{name}</h1>
    </div>
  );
}
