"use client";

import { Autocomplete, TextField } from "@mui/material";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useSyncExternalStore } from "use-sync-external-store/shim";

import { useGetAllCustomersQuery } from "@/core/queries/customers.queries";
import { customerFilterStore } from "../hooks/customerFilter";

export function CustomerFilter() {
  const customersQuery = useGetAllCustomersQuery();
  const { customer } = useSyncExternalStore(
    customerFilterStore.subscribe,
    customerFilterStore.getState,
    customerFilterStore.getState,
  );

  const pathname = usePathname();

  useEffect(() => {
    return () => {
      customerFilterStore.setState(() => ({ customer: null }));
    };
  }, [pathname]);

  return (
    <div className="mb-4 inline-block min-w-[250px] lg:mb-0 lg:ml-8">
      <Autocomplete
        disablePortal
        classes={{ popper: "z-30" }}
        options={customersQuery.data?.data || []}
        getOptionLabel={(option) => option.name}
        value={customer}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        renderInput={(params) => (
          <TextField
            {...params}
            fullWidth
            label="Customer"
            variant="outlined"
            size="small"
          />
        )}
        onChange={(event, newValue) => {
          customerFilterStore.setState(() => ({ customer: newValue }));
        }}
      />
    </div>
  );
}
