"use client";

import { useFormState } from "react-hook-form";

import { useSidebarState } from "../../../store/use-sidebar-state";

/**
 * Single-purpose subscriber: reads `isDirty` from the surrounding RHF
 * FormProvider and pushes it into the sidebar store during render. Lets
 * the equipment navigator's "discard unsaved changes" prompt react to
 * live form edits without the form hook needing a useEffect.
 *
 * RHF only re-renders this component when `isDirty` actually toggles, so
 * the equality guard is mostly defensive against a same-value notification.
 *
 * Must be rendered inside a `<FormProvider>` — otherwise `useFormState`
 * has no context to read from.
 */
export function RepairFormDirtySubscriber() {
  const { isDirty } = useFormState();

  if (useSidebarState.getState().isRepairFormDirty !== isDirty) {
    useSidebarState.setState({ isRepairFormDirty: isDirty });
  }

  return null;
}
