"use client";

import { Button } from "@nclarity/ui";
import { Avatar, Typography } from "@mui/material";
import { useParams, useRouter } from "next/navigation";
import { Fragment } from "react";

import { formatPhone } from "@/app/(private)/buildings/[buildingId]/_core/hooks/formatPhone";
import Loader from "@/components/loader/Loader";
import { useGetCustomerQuery } from "@/core/queries/customers.queries";
import { AssignedBuildingsCard } from "./assignedBuildings";

export default function CustomerDetailFeature() {
  const router = useRouter();
  const { customerId } = useParams<{ customerId: string }>();
  const customerQuery = useGetCustomerQuery(customerId);

  return (
    <Fragment>
      {customerQuery.isLoading ? <Loader /> : null}
      {customerQuery.isSuccess ? (
        <Fragment>
          <header className="flex flex-row justify-between">
            <Typography variant="h2">
              Customers / {customerQuery.data?.name}
            </Typography>
            <div>
              <Button
                onClick={() => router.push(`/customers/${customerId}/edit`)}
              >
                Edit Customer
              </Button>
            </div>
          </header>
          <main className="mt-8 grid grid-cols-6 gap-4">
            <article className="col-span-2 grid gap-4">
              <section className="rounded-lg bg-white p-4 shadow-md">
                <Typography variant="h5" color="primary" className="mb-4">
                  Customer information
                </Typography>
                <h4 className="text-brand m-0 text-base font-medium">Name</h4>
                <p className="mt-0">{customerQuery.data?.name}</p>
                <h4 className="text-brand m-0 text-base font-medium">Logo</h4>
                <Avatar
                  className="mt-2 h-24 w-24"
                  src={customerQuery.data?.logo}
                  alt={customerQuery.data?.name}
                />
              </section>
              <section className="rounded-lg bg-white p-4 shadow-md">
                <Typography variant="h5" color="primary" className="mb-4">
                  Company contact
                </Typography>
                <h4 className="text-brand m-0 text-base font-medium">Name</h4>
                <p className="mt-0">{customerQuery.data?.representative}</p>
                <h4 className="text-brand m-0 text-base font-medium">Phone</h4>
                <p className="mt-0">
                  {formatPhone(customerQuery.data?.phone as string)}
                </p>
                <h4 className="text-brand m-0 text-base font-medium">Email</h4>
                <p className="mt-0">{customerQuery.data?.email}</p>
              </section>
            </article>
            <AssignedBuildingsCard />
          </main>
        </Fragment>
      ) : null}
    </Fragment>
  );
}
