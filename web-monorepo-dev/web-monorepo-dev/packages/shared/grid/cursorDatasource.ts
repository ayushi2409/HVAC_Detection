import { GridStateAllowlist } from "@nclarity/ui";
import {
  IServerSideDatasource,
  IServerSideGetRowsParams,
} from "ag-grid-community";

export type CursorSort = { field: string; direction: "asc" | "desc" };
export type CursorFilter = Record<string, unknown>;

export type CursorPage<TApiRow> = {
  data: TApiRow[];
  pagination: {
    nextCursor: string | null;
    hasMore: boolean;
  };
};

export type CursorDatasourceRequest = {
  limit: number;
  cursor?: string;
  sort: CursorSort[];
  filter: CursorFilter;
};

export type CreateCursorDatasourceOptions<TRow, TApiRow> = {
  /** Fields the endpoint accepts a filter on. Anything else in the grid's
   * filterModel fails the request rather than silently returning fewer rows. */
  allowlist: Pick<GridStateAllowlist, "filter">;
  fetchPage: (request: CursorDatasourceRequest) => Promise<CursorPage<TApiRow>>;
  mapRow: (row: TApiRow) => TRow;
  /** Called when the grid requests a filter field outside the allowlist.
   * Defaults to a console.error — pass this to surface it to the user
   * (e.g. a toast), since that choice belongs to the implementer, not this
   * shared datasource. */
  onUnsupportedFilter?: (fields: string[]) => void;
};

/**
 * ag-grid server-side datasource for a forward-only cursor API. Maps a block
 * request to { limit, cursor }, translates sortModel/filterModel into the
 * API's { sort, filter } shape, and always reports the row count as unknown
 * (-1) while more rows may exist — the API never tells us a total up front,
 * only whether the current page has more after it.
 *
 * The cursor for each block boundary is kept in a closure Map, not in
 * ag-grid's own row cache, so a cache purge (e.g. from a block scrolled out
 * of cacheBlockSize) can't lose the chain needed to keep paging forward.
 */
export function createCursorDatasource<TRow, TApiRow = TRow>(
  options: CreateCursorDatasourceOptions<TRow, TApiRow>,
): IServerSideDatasource {
  const {
    allowlist,
    fetchPage,
    mapRow,
    onUnsupportedFilter = (fields) =>
      console.error(
        `[createCursorDatasource] Filtering by ${fields.join(
          ", ",
        )} isn't supported on this table.`,
      ),
  } = options;

  let cursorsByBoundary = new Map<number, string | undefined>();
  let scopeKey: string | null = null;

  // ag-grid allows multiple block requests in flight at once by default
  // (maxConcurrentDatasourceRequests, default 2). The cursor chain below
  // only works if block N's response (and its cursor) is recorded before
  // block N+1 looks it up, so every getRows call is queued onto this chain
  // to force them to actually run one at a time, regardless of how many
  // ag-grid fires concurrently.
  let requestQueue: Promise<void> = Promise.resolve();

  const handleGetRows = async (params: IServerSideGetRowsParams) => {
    const { startRow = 0, endRow, sortModel, filterModel } = params.request;
    const blockEnd = endRow ?? startRow + 100;

    const filterFields = Object.keys(filterModel ?? {});
    const unsupportedFilters = filterFields.filter(
      (field) => !allowlist.filter.includes(field),
    );

    if (unsupportedFilters.length > 0) {
      onUnsupportedFilter(unsupportedFilters);
      params.fail();

      return;
    }

    const sort: CursorSort[] = (sortModel ?? []).map((item) => ({
      field: item.colId,
      direction: item.sort as "asc" | "desc",
    }));
    const filter: CursorFilter = { ...filterModel };

    const nextScopeKey = JSON.stringify({ sort, filter });

    if (nextScopeKey !== scopeKey) {
      scopeKey = nextScopeKey;
      cursorsByBoundary = new Map();
    }

    let cursor: string | undefined;

    if (startRow !== 0) {
      if (!cursorsByBoundary.has(startRow)) {
        // Grid asked for a boundary we never reached in this scope. This
        // happens right after a sort/filter change: ag-grid tries to keep
        // the user's current scroll position and requests whatever block
        // covers it, rather than starting over at row 0 — but a
        // forward-only cursor API can only ever answer row 0 in a scope
        // it has no prior cursor for. Fail this specific request, but
        // force the grid back to the top so it re-requests row 0, which
        // we can answer, instead of leaving the view stuck on an error.
        params.fail();
        params.api.ensureIndexVisible(0, "top");

        return;
      }
      cursor = cursorsByBoundary.get(startRow);
    }

    try {
      const page = await fetchPage({
        limit: blockEnd - startRow,
        cursor,
        sort,
        filter,
      });
      const nextBoundary = startRow + page.data.length;

      cursorsByBoundary.set(
        nextBoundary,
        page.pagination.nextCursor ?? undefined,
      );

      params.success({
        rowData: page.data.map(mapRow),
        rowCount: page.pagination.hasMore ? -1 : nextBoundary,
      });

      if (nextBoundary === 0) {
        params.api.showNoRowsOverlay();
      } else if (startRow === 0) {
        params.api.hideOverlay();
      }
    } catch (error) {
      console.error("[createCursorDatasource] getRows failed:", error);
      params.fail();
    }
  };

  return {
    getRows: (params: IServerSideGetRowsParams) => {
      requestQueue = requestQueue
        .then(() => handleGetRows(params))
        .catch(() => {});
    },
  };
}
