import { Avatar } from "@mui/material";
import { compact } from "lodash";
import { useSyncExternalStore } from "use-sync-external-store/shim";

import { useGetAllBuildingsQuery } from "@/core/queries/buildings.queries";
import { formatPhoneNumber } from "@/features/customer-list/helpers";
import { scoreCardStore } from "../../hooks/scoreCardStore";

export function CustomerInformation() {
  const { data } = useSyncExternalStore(
    scoreCardStore.subscribe,
    scoreCardStore.getState,
  );

  const buildingQuery = useGetAllBuildingsQuery();

  if (!data) {
    return null;
  }

  const building = buildingQuery.data?.find(
    (building) => building.id === data?.buildingId,
  );

  if (!building) {
    return null;
  }

  const buildingContact = building.contactInfo as {
    name: string;
    email: string;
    phone: string;
  };

  return (
    <div className="col-span-1 grid grid-cols-3 gap-2">
      <h1 className="text-brand col-span-3 mb-0 text-lg">Building:</h1>
      <div className="col-span-1">
        <Avatar
          src={building.image ?? ""}
          alt={building.name}
          variant="square"
          classes={{ root: "w-full h-full" }}
        />
      </div>
      <div className="col-span-2">
        <table className="table-auto text-left">
          <tbody>
            <tr>
              <th className="py-1 pr-2">Customer</th>
              <td className="py-1 pl-2">{building.customer.name}</td>
            </tr>
            <tr>
              <th className="py-1 pr-2">Building</th>
              <td className="py-1 pl-2">{building.name}</td>
            </tr>
            <tr>
              <th className="py-1 pr-2">Address</th>
              <td className="py-1 pl-2">
                {compact([
                  building.address,
                  building.city,
                  building.state,
                  building.zipcode,
                ]).join(", ")}
              </td>
            </tr>
            <tr>
              <th className="py-1 pr-2">Contact</th>
              <td className="py-1 pl-2">{buildingContact.name}</td>
            </tr>
            <tr>
              <th className="py-1 pr-2">Phone</th>
              <td className="py-1 pl-2">
                {formatPhoneNumber(buildingContact.phone)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
