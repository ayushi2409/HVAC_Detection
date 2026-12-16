"use client";

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  SelectField,
  SelectItem,
} from "@nclarity/ui";
import { useRouter } from "next/navigation";
import { Fragment } from "react";

import queryClient from "@/config/queryClient";
import { customersKeys } from "@/core/factories/queryKeys.factory";
import { useGetAllCustomersQuery } from "@/core/queries/customers.queries";
import { useEnrollBuilding } from "../hooks/enrollBuilding";

export function EnrollBuildingModal() {
  const {
    mutation: enrollBuilding,
    isOpen,
    setIsOpen,
    setDataSelected,
    dataSelected,
  } = useEnrollBuilding();
  const customers = useGetAllCustomersQuery();
  const router = useRouter();

  const selectedCustomer = customers.data?.data.find(
    (c) => c.id === dataSelected.customer,
  );

  const availableBuildings = selectedCustomer?.customerBuildings?.filter(
    (b) => !b.isCbmEnrolled,
  );

  const hasAvailableBuildings = (availableBuildings?.length ?? 0) > 0;

  return (
    <Dialog open={isOpen} onOpenChange={() => setIsOpen(!isOpen)}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary-dark max-h-11 min-w-[250px]">
          Enroll Building
        </Button>
      </DialogTrigger>
      <DialogContent asChild>
        <div className="flex min-h-[550px] w-full max-w-[700px] flex-col items-center p-8">
          <div className="w-full text-center">
            <h3 className="text-brand mb-6 text-2xl font-semibold">
              Enroll Building
            </h3>
          </div>

          <div className="flex w-full flex-1 flex-col space-y-6">
            <p className="text-center text-gray-600">
              Before a building can be added, we need to know a few details.
            </p>

            <div className="space-y-8">
              <SelectField
                label="Customer"
                className="w-full"
                onValueChange={(value) =>
                  setDataSelected({ customer: value, building: undefined })
                }
              >
                {customers.data?.data?.map((customer) => (
                  <SelectItem key={customer.id} value={customer.id}>
                    {customer.name}
                  </SelectItem>
                ))}
              </SelectField>

              {dataSelected.customer && hasAvailableBuildings ? (
                <Fragment>
                  <SelectField
                    label="Building"
                    className="w-full"
                    onValueChange={(value) =>
                      setDataSelected({ ...dataSelected, building: value })
                    }
                  >
                    {availableBuildings?.map((building) => (
                      <SelectItem key={building.id} value={building.id}>
                        {building.name}
                      </SelectItem>
                    ))}
                  </SelectField>

                  <div className="space-y-4 text-center">
                    <p className="text-sm text-gray-500">
                      Don&apos;t see the building you&apos;re looking for?
                    </p>
                    <p className="text-sm text-gray-500">
                      Click &quot;Add new building&quot; to create one under the
                      selected customer
                    </p>
                    <Button
                      variant="outlined"
                      className="w-max"
                      onClick={() =>
                        router.push(
                          `/buildings/add?customerId=${dataSelected.customer}`,
                        )
                      }
                    >
                      Add new building
                    </Button>
                  </div>
                </Fragment>
              ) : null}

              {dataSelected.customer && !hasAvailableBuildings ? (
                <div className="space-y-2 text-center text-sm text-gray-600">
                  <p>All buildings under this customer are already enrolled.</p>
                  <p>Want to create a new one?</p>
                  <Button
                    variant="outlined"
                    onClick={() =>
                      router.push(
                        `/buildings/add?customerId=${dataSelected.customer}`,
                      )
                    }
                  >
                    Add new building
                  </Button>
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-8 flex w-full items-center justify-between">
            <DialogClose variant="text">Cancel</DialogClose>
            {hasAvailableBuildings ? (
              <Button
                disabled={!dataSelected.building}
                onClick={() =>
                  enrollBuilding.mutate(
                    {
                      buildingId: dataSelected.building ?? "",
                    },
                    {
                      onSuccess: () => {
                        queryClient.invalidateQueries(customersKeys.list);
                        customers.refetch();
                      },
                    },
                  )
                }
              >
                Enroll Building
              </Button>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
