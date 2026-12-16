import { create } from "zustand";

import { EquipmentListWithSetting } from "@/app/(private)/equipment/_core/hooks/useEquipmentList";

type MarkedToDeleteEquipment =
  | {
      shouldDelete: false;
    }
  | {
      shouldDelete: true;
      row: EquipmentListWithSetting;
    };

export const useEquipmentDeletionStore = create<MarkedToDeleteEquipment>()(
  () => ({
    shouldDelete: false,
  }),
);

export const markEquipmentToDelete = (row: EquipmentListWithSetting) => {
  useEquipmentDeletionStore.setState({ shouldDelete: true, row });
};

export const unmarkEquipmentToDelete = () => {
  useEquipmentDeletionStore.setState({ shouldDelete: false });
};
