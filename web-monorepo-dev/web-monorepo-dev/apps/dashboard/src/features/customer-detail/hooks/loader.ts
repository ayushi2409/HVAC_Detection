import { LoaderFunction } from "@/core/types";
import queryClient from "../../../config/queryClient";
import { getCustomerDetailQueryDefinition } from "../../../core/queries/customers.queries";

// TODO: migrate to server side prefetching with react query
export function dataForCustomerDetailPageLoader(): LoaderFunction {
  return async ({ params }) => {
    const customerDetailQuery = getCustomerDetailQueryDefinition(
      params.customerId as string,
    );

    const customerDetailData = queryClient.getQueryData(
      customerDetailQuery.queryKey,
    );

    if (customerDetailData) {
      return {
        customerDetailData: Promise.resolve(customerDetailData),
      };
    }

    const response = await queryClient.fetchQuery(customerDetailQuery);

    return {
      customerDetailData: response,
    };
  };
}
