import { GridState } from "ag-grid-community";

/**
 * Fields a server-driven grid's endpoint actually accepts. `filter` is
 * required because dropping unsupported filters is the whole point of this
 * type; `sort` is optional since most endpoints sort more permissively than
 * they filter.
 */
export type GridStateAllowlist = {
  filter: readonly string[];
  sort?: readonly string[];
};

export type SanitizeGridStateResult = {
  state: GridState;
  droppedFilterFields: string[];
};

/**
 * Drops any restored filter/sort referencing a field the current allowlist
 * doesn't support, so a saved-before-this-change table state (Loss 4 in
 * DEV-2371's spec) loads without throwing or silently returning an empty grid.
 * Sort fields are dropped without surfacing anything to the user; dropped
 * filter fields are returned so the caller can show a message.
 */
export function sanitizeGridState(
  state: GridState,
  allowlist: GridStateAllowlist,
): SanitizeGridStateResult {
  const droppedFilterFields: string[] = [];
  let filter = state.filter;

  if (filter?.filterModel) {
    const filterModel: NonNullable<GridState["filter"]>["filterModel"] = {};

    for (const [field, value] of Object.entries(filter.filterModel)) {
      if (allowlist.filter.includes(field)) {
        filterModel[field] = value;
      } else {
        droppedFilterFields.push(field);
      }
    }

    filter = { ...filter, filterModel };
  }

  let sort = state.sort;

  if (sort?.sortModel && allowlist.sort) {
    sort = {
      ...sort,
      sortModel: sort.sortModel.filter((item) =>
        allowlist.sort!.includes(item.colId),
      ),
    };
  }

  return { state: { ...state, filter, sort }, droppedFilterFields };
}
