import { create } from "zustand";

import type { BroadcastMessageFormValues } from "../validations/messageSchema";

export const useShowMessagePreviewStore = create<{
  shouldShow: boolean;
  message: Partial<BroadcastMessageFormValues> | null;
}>()(() => ({
  shouldShow: false,
  message: null,
}));

export const showMessagePreview = (
  message: Partial<BroadcastMessageFormValues>,
) => {
  useShowMessagePreviewStore.setState({ shouldShow: true, message });
};

export const hideMessagePreview = () => {
  useShowMessagePreviewStore.setState({ shouldShow: false, message: null });
};
