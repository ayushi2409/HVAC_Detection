"use client";

import { AgTable, Button } from "@nclarity/ui";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Fragment, useMemo, useState } from "react";

import { getAgCustomerAgColumns } from "@/app/(private)/customers/_core/components/columns";
import Loader from "../../../components/loader/Loader";
import { customersKeys } from "../../../core/factories/queryKeys.factory";
import { useGetAllCustomersQuery } from "../../../core/queries/customers.queries";
import { CustomerWithBuildings } from "../../../core/services/customers.service";
import { DeleteCustomer } from "./delete";
import { InformationBox } from "./informationBox";
import { NoCustomers } from "./no-data";

export default function CustomersListFeature() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [customerToDelete, setCustomerToDelete] = useState<
    CustomerWithBuildings | undefined
  >();

  const customerQueryCompletedCustomers = useGetAllCustomersQuery({
    refetchOnWindowFocus: false,
  });
  const dataCustomers = customerQueryCompletedCustomers.data?.data;

  const handleAction = useMemo(() => {
    return {
      onDelete: (customer: CustomerWithBuildings) =>
        setCustomerToDelete(customer),
      onEdit: (customer: CustomerWithBuildings) =>
        router.push(`/customers/${customer?.id}/edit`),
    };
  }, [router]);

  const columnDefs = useMemo(
    () => getAgCustomerAgColumns(handleAction),
    [handleAction],
  );

  if (
    customerQueryCompletedCustomers.isSuccess &&
    customerQueryCompletedCustomers.data?.data?.length === 0
  ) {
    return <NoCustomers />;
  }

  return (
    <Fragment>
      {customerQueryCompletedCustomers.isLoading ? <Loader /> : null}
      {customerQueryCompletedCustomers.isSuccess ? (
        <Fragment>
          <div className="flex items-center justify-between">
            <h1 className="m-0 text-5xl font-bold text-black/80">Customers</h1>
            <Button
              className="max-h-11 min-w-[250px]"
              onClick={() => router.push("/customers/add")}
            >
              Add customer
            </Button>
          </div>
          <AgTable
            key={customerQueryCompletedCustomers.dataUpdatedAt}
            data-cy="customers-table"
            rowData={dataCustomers}
            columnDefs={columnDefs}
            loading={customerQueryCompletedCustomers?.isLoading}
            tableKey="customers-list"
            autoSizeStrategy={{
              type: "fitCellContents",
            }}
          />
          <InformationBox customers={dataCustomers ?? []} />
        </Fragment>
      ) : null}

      {customerToDelete !== undefined ? (
        <DeleteCustomer
          values={customerToDelete}
          onCancel={() => setCustomerToDelete(undefined)}
          onSuccess={() => {
            setCustomerToDelete(undefined);
            queryClient.invalidateQueries(customersKeys.paginate(12));
          }}
        />
      ) : null}
    </Fragment>
  );
}
