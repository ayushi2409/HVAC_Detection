import { EquipmentNotes } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/notes/list";
import { SsrEquipmentService } from "@/app/(private)/equipment/_core/service.ssr";

export default async function EquipmentNotesParallelPage(props: {
  params: { equipmentId: string; insightId?: string };
}) {
  const { params } = props;
  const { equipmentId } = params;

  const equipment = await SsrEquipmentService.getEquipmentById(equipmentId);

  return <EquipmentNotes equipmentId={equipment.id} />;
}
