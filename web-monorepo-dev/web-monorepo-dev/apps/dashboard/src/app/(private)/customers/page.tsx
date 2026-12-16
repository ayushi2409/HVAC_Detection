import { Metadata } from "next";

import CustomersListFeature from "../../../features/customer-list/components/list";

export const metadata: Metadata = {
  title: "Customers - nClarity",
  description: "List all the customers associated to your account.",
};

export default function CustomersPage() {
  return <CustomersListFeature />;
}
