export type CursorSearchParamsInput = {
  limit: number;
  cursor?: string;
  search?: string;
  sort?: string;
  order?: "asc" | "desc";
};

export function buildCursorSearchParams(
  params: CursorSearchParamsInput,
): Array<[string, string]> {
  const searchParams: Array<[string, string]> = [
    ["limit", params.limit.toString()],
  ];

  if (params.cursor) {
    searchParams.push(["cursor", params.cursor]);
  }

  if (params.search) {
    searchParams.push(["search", params.search]);
  }

  if (params.sort) {
    searchParams.push(["sort", params.sort]);
  }

  if (params.order) {
    searchParams.push(["order", params.order]);
  }

  return searchParams;
}
