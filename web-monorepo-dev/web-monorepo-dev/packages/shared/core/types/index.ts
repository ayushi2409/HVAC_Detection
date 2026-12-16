export type ApiResponse<TData = unknown> = {
  status: string | boolean;
  data: TData;
  pagination?: {
    take: number;
    nextCursor: string;
  };
};

export type PaginationQueryParams = {
  page: number;
  pageSize: number;
  paginate: 1 | 0;
};
