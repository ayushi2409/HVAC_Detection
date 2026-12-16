import { AgGridReactProps } from "ag-grid-react";
import React from "react";

import { GridStateAllowlist } from "./gridStateAllowlist";

export type AgTableProps<TData> = Omit<AgGridReactProps<TData>, "sideBar"> & {
  noDataElement?: React.ElementType;
  tableKey: string;
  /** Pass through to AG Grid. Omit or set to false to hide sidebar. */
  sideBar?: AgGridReactProps<TData>["sideBar"];
  /**
   * Fields a server-driven grid's datasource actually accepts. When set, a
   * restored `${tableKey}-table-state` is validated against it: unsupported
   * sort fields are dropped silently, unsupported filter fields are dropped
   * and reported via `onUnsupportedSavedFilter`. Omit for client-side grids —
   * restore behavior is unchanged when this isn't passed.
   */
  gridStateAllowlist?: GridStateAllowlist;
  /**
   * Called with the field names dropped from a restored filter state because
   * they're no longer in `gridStateAllowlist`. Defaults to a console.warn —
   * pass this to surface it to the user (e.g. a toast), since that choice
   * belongs to the implementer, not this component. Only invoked when
   * `gridStateAllowlist` is set and there's something to drop.
   */
  onUnsupportedSavedFilter?: (fields: string[]) => void;
};
