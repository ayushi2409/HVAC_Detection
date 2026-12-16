import type { ReactNode } from "react";
import { create } from "zustand";

/**
 * Shared layout slots that the active BuildOps tab page can override.
 *
 * - `node`: action buttons rendered in the tabs row (next to
 *   "Connection / Buildings / Logs").
 * - `titleSuffix`: appended to the layout title as "BuildOps / <suffix>".
 *   Use `null` to render just "BuildOps".
 *
 * Pages call `useBuildOpsTabActions.setState({...})` during render. The
 * layout subscribes and renders the values. Pages must memoise any JSX
 * (e.g. via `useMemo`) so identity is stable across renders — zustand
 * only notifies the layout when references change, which keeps this safe
 * from infinite render loops.
 */
type BuildOpsTabActionsState = {
  node: ReactNode | null;
  titleSuffix: string | null;
};

export const useBuildOpsTabActions = create<BuildOpsTabActionsState>(() => ({
  node: null,
  titleSuffix: null,
}));
