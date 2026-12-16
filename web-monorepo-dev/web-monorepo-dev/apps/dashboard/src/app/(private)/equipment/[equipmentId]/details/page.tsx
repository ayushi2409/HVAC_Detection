import { EquipmentType } from "@nclarityai/contracts";
import { Metadata } from "next";

import { SsrEquipmentService } from "@/app/(private)/equipment/_core/service.ssr";
import ChillerDetailsPage from "./_core/components/pages/ChillerDetailsPage";
import PackagedDetailsPage from "./_core/components/pages/PackagedDetailsPage";

type Props = {
  params: { equipmentId: string };
  searchParams: { equipmentProfileId: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // read route params
  const equipment = await SsrEquipmentService.getEquipmentById(
    params.equipmentId,
  );

  const name = equipment.profile?.data?.equipmentInfo?.System?.Name ?? "";

  return {
    title: `${name} - nClarity Dashboard`,
    description: "View an equipment's gauges, charts, insights, and notes.",
  };
}

export default async function EquipmentDetailPage({ params }: Props) {
  const equipment = await SsrEquipmentService.getEquipmentById(
    params.equipmentId,
  );

  if (equipment.type === EquipmentType.Chiller) {
    return <ChillerDetailsPage equipmentId={params.equipmentId} />;
  }

  // Default to Packaged equipment type
  return <PackagedDetailsPage equipmentId={params.equipmentId} />;
}
