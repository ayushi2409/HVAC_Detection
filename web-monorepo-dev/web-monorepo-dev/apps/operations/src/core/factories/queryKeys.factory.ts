export type QueryKeysByService = "accounts" | "pulses" | "ops-users";
export type DetailQueryKeyByService<Service extends QueryKeysByService> = (
  id: string | number,
) => [Service, typeof id, "detail"];
export type QueryKeysFactory<Service extends QueryKeysByService> = {
  list: [Service, "list"];
  detail: DetailQueryKeyByService<Service>;
};
export type PaginationQueryKeyByService<Service extends QueryKeysByService> = (
  offset: number,
  limit: number,
) => [Service, "pagination", typeof offset, typeof limit];

export type PulsesQueryKeysFactory = QueryKeysFactory<"pulses">;
export const pulsesKeys: PulsesQueryKeysFactory = {
  list: ["pulses", "list"],
  detail: (id: number | string) => ["pulses", id, "detail"],
};

export const usersKeys: QueryKeysFactory<"ops-users"> = {
  list: ["ops-users", "list"],
  detail: (id: string | number) => ["ops-users", id, "detail"],
};
