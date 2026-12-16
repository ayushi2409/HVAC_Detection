import { createStore } from "@/core/helpers/createStore";
import { CustomerWithBuildings } from "@/core/services/customers.service";

type CustomerFilterStore = {
  customer: CustomerWithBuildings | null;
};

export const customerFilterStore = createStore<CustomerFilterStore>({
  customer: null,
});
