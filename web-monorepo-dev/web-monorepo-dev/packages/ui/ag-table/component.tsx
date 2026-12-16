"use client";

import {
  GridState,
  ModuleRegistry,
  StateUpdatedEvent,
  ValidationModule,
} from "ag-grid-community";
import { AllEnterpriseModule, LicenseManager } from "ag-grid-enterprise";
import { AgGridReact } from "ag-grid-react";
import { useCallback, useMemo, useRef } from "react";

import { deepMerge } from "../hooks/deepMerge";
import { sanitizeGridState } from "./gridStateAllowlist";
import "./style.css";
import { agGridNclarityTheme } from "./theme";
import { AgTableProps } from "./types";

LicenseManager.setLicenseKey(process.env.NEXT_PUBLIC_AG_CHARTS_LICENSE_KEY!);

ModuleRegistry.registerModules([
  AllEnterpriseModule,
  ...(process.env.NODE_ENV !== "production" ? [ValidationModule] : []),
]);

export function AgTable<TData>(props: AgTableProps<TData>) {
  const {
    noDataElement,
    tableKey,
    initialState,
    defaultColDef: defaultColDefProp,
    sideBar: sideBarProp,
    autoSizeStrategy: autoSizeStrategyProp,
    autoGroupColumnDef,
    gridStateAllowlist,
    onUnsupportedSavedFilter,
    ...tableProps
  } = props;
  const gridRef = useRef<AgGridReact<TData> | null>(null);
  const key = tableKey ?? "ag-table";

  const mixedState = useMemo(() => {
    if (typeof window === "undefined") {
      return initialState;
    }

    const localStorageItem = localStorage.getItem(`${key}-table-state`);
    const localStorageState = localStorageItem
      ? (JSON.parse(localStorageItem) as GridState)
      : {};

    const merged = {
      ...deepMerge(localStorageState, initialState),
      filter: initialState?.filter ?? localStorageState?.filter,
    };

    if (!gridStateAllowlist) {
      return merged;
    }

    const { state: sanitized, droppedFilterFields } = sanitizeGridState(
      merged,
      gridStateAllowlist,
    );

    if (droppedFilterFields.length > 0) {
      if (onUnsupportedSavedFilter) {
        onUnsupportedSavedFilter(droppedFilterFields);
      } else {
        console.warn(
          `[AgTable] Your saved filter on ${droppedFilterFields.join(
            ", ",
          )} is no longer supported and was removed.`,
        );
      }
    }

    return sanitized;
  }, [initialState, key, gridStateAllowlist, onUnsupportedSavedFilter]);

  const defaultColDef = useMemo(
    () =>
      deepMerge(
        {
          enableRowGroup: true,
          enableValue: true,
          resizable: true,
          filter: true,
          cellClass: "flex items-center py-2 truncate",
          filterParams: {
            suppressSorting: false,
            comparator: (a?: string, b?: string) => {
              if (!a || !b) {
                return 0;
              }

              return a.localeCompare(b, "en-US", { sensitivity: "base" });
            },
          },
        },
        defaultColDefProp,
      ),
    [defaultColDefProp],
  );
  const sideBar = useMemo(
    () =>
      deepMerge(
        {
          toolPanels: [
            {
              id: "columns",
              labelDefault: "Columns",
              labelKey: "columns",
              iconKey: "columns",
              toolPanel: "agColumnsToolPanel",
              toolPanelParams: {
                suppressPivotMode: true,
                suppressRowGroups: true,
                suppressValues: true,
              },
            },
            "filters",
          ],
        },
        sideBarProp,
      ),
    [sideBarProp],
  );
  const autoSizeStrategy = useMemo(
    () =>
      deepMerge(
        {
          type: "fitCellContents" as const,
          columnLimits: [
            {
              colId: "actions",
              minWidth: 50,
              maxWidth: 60,
            },
          ],
          defaultMaxWidth: 300,
        },
        autoSizeStrategyProp,
      ),
    [autoSizeStrategyProp],
  );

  const onStateUpdated = useCallback(
    (event: StateUpdatedEvent<TData>) => {
      localStorage.setItem(`${key}-table-state`, JSON.stringify(event.state));
    },
    [key],
  );

  return (
    <div className="table-container mb-4 mt-4">
      <div className="ag-theme-alpine h-full w-full font-sans">
        <AgGridReact
          ref={gridRef}
          rowGroupPanelShow="never"
          domLayout="autoHeight"
          noRowsOverlayComponent={noDataElement}
          defaultColDef={defaultColDef}
          sideBar={sideBar}
          pivotMode={false}
          autoSizeStrategy={autoSizeStrategy}
          theme={agGridNclarityTheme}
          initialState={mixedState}
          onStateUpdated={onStateUpdated}
          {...tableProps}
          autoGroupColumnDef={autoGroupColumnDef}
        />
      </div>
    </div>
  );
}
