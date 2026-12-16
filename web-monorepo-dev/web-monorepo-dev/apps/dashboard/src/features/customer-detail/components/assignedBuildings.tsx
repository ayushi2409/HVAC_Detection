import {
  Avatar,
  Link,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Typography,
} from "@mui/material";
import { useParams, useRouter } from "next/navigation";

import Button from "../../../components/common/Button";
import { useGetCustomerQuery } from "../../../core/queries/customers.queries";

export function AssignedBuildingsCard() {
  const router = useRouter();
  const { customerId } = useParams<{ customerId: string }>();

  const customerQuery = useGetCustomerQuery(customerId as string);

  if (!customerQuery.data) {
    return null;
  }

  return (
    <section className="col-span-4 rounded-lg bg-white p-6 shadow-md">
      <Typography variant="h5" color="primary" className="mb-4">
        Assigned buildings
      </Typography>
      {customerQuery.data?.customerBuildings.length === 0 ? (
        <p>There are no buildings. Let&apos;s add one.</p>
      ) : null}
      {customerQuery.data.customerBuildings.length > 0 ? (
        <List>
          {customerQuery.data?.customerBuildings
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((building) => (
              <ListItem key={building.id}>
                <ListItemAvatar>
                  <Avatar alt={building.name} src={building.image ?? ""} />
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Link href={`/buildings/${building.id}`}>
                      {building.name}
                    </Link>
                  }
                  secondary={
                    <span>
                      {[building.address, building.city, building.country].join(
                        ", ",
                      )}
                    </span>
                  }
                />
              </ListItem>
            ))}
        </List>
      ) : null}
      <div className="mt-6">
        <Button
          onClick={() => {
            router.push(`/buildings/add?customerId=${customerId}`);
          }}
        >
          Add New Building
        </Button>
      </div>
    </section>
  );
}
