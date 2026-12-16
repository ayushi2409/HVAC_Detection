import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  CellContext,
  EquipmentIcon,
} from "@nclarity/ui";
import { xEquipmentProfiles } from "@nclarityai/contracts";

import { useGetEquipmentPhotosQuery } from "@/core/queries/equipment.queries";
import useGetEquipmentProfileQuery from "@/core/queries/equipmentProfile.queries";
import { EquipmentTableDataRow } from "./table";

export function EquipmentPhotoCell(
  props: CellContext<EquipmentTableDataRow, string>,
) {
  const { getValue, row } = props;
  const imageQuery = useGetEquipmentPhotosQuery(getValue());

  const profileQuery = useGetEquipmentProfileQuery(row.original.documentId);

  const photos = imageQuery.data?.map((item) => item.displayUrl) || [];
  const systemName = (
    profileQuery.data?.data.equipmentInfo
      ?.System as unknown as xEquipmentProfiles.PackageSystemsEquipmentInfoSystem
  )?.Name;

  return (
    <Avatar>
      <AvatarImage src={photos[0]} alt={`Photo for equipment ${systemName}`} />
      <AvatarFallback className="AvatarFallback" delayMs={600}>
        <EquipmentIcon className="h-6 w-6 fill-gray-600" />
      </AvatarFallback>
    </Avatar>
  );
}
