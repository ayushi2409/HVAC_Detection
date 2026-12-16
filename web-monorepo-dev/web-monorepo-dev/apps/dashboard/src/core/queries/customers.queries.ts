import {
  UseInfiniteQueryOptions,
  UseQueryOptions,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { AxiosError } from "axios";

import { customersKeys } from "../factories/queryKeys.factory";
import CustomersService, {
  GetAllCustomersResponse,
} from "../services/customers.service";

export function customersQueryDefinition(): UseQueryOptions<
  GetAllCustomersResponse,
  AxiosError,
  GetAllCustomersResponse
> {
  const queryKey = customersKeys.list;

  return {
    queryKey,
    queryFn: () => CustomersService.getAllCustomers(),
  };
}

export function useGetAllCustomersQuery(
  options?: UseQueryOptions<
    GetAllCustomersResponse,
    AxiosError,
    GetAllCustomersResponse
  >,
) {
  const queryDefinition = customersQueryDefinition();

  const query = useQuery<
    GetAllCustomersResponse,
    AxiosError,
    GetAllCustomersResponse
  >({
    ...options,
    ...queryDefinition,
  });

  return query;
}

export function useGetAllCustomersPaginatedQuery(
  take: number,
  nextCursor?: string,
  options?: UseInfiniteQueryOptions<
    GetAllCustomersResponse,
    AxiosError,
    GetAllCustomersResponse
  >,
) {
  return useInfiniteQuery<
    GetAllCustomersResponse,
    AxiosError,
    GetAllCustomersResponse
  >(
    customersKeys.paginate(take, nextCursor),
    ({ pageParam }) =>
      CustomersService.getAllCustomerPaginated(take, pageParam),
    {
      ...options,
      getNextPageParam: (lastPage) => lastPage.pagination?.nextCursor,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
    },
  );
}

export function getCustomerDetailQueryDefinition(customerId: string) {
  const queryKey = customersKeys.detail(customerId);

  return {
    queryKey,
    queryFn: () => CustomersService.getCustomer(customerId),
  };
}

export function useGetCustomerQuery(customerId: string) {
  const queryDefinition = getCustomerDetailQueryDefinition(customerId);

  const query = useQuery({
    ...queryDefinition,
  });

  return query;
}
