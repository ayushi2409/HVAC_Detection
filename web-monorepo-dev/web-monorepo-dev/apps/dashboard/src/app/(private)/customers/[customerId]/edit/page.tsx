"use client";

import { useParams } from "next/navigation";
import { Fragment } from "react";

import Loader from "../../../../../components/loader/Loader";
import { useGetCustomerQuery } from "../../../../../core/queries/customers.queries";
import FormEditCustomer from "../../../../../features/customer-list/components/formEditCustomer";

function EditCustomer() {
  const { customerId } = useParams<{ customerId: string }>();
  const customerQuery = useGetCustomerQuery(customerId);

  return (
    <Fragment>
      {customerQuery.isLoading ? <Loader /> : null}
      {customerQuery.isSuccess ? <FormEditCustomer /> : null}
    </Fragment>
  );
}

export default EditCustomer;
