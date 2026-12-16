// The password lives in WorkOS, not in `uc_users`. It only authenticates once
// the environment has WORKOS_DASHBOARD_AUTH_ENABLED turned on.
export const DASHBOARD_TEST_USER = {
  email: "support+e2e-test-cases-dev@nclarity.com",
  password: "super-long-password-memorable",
};

export const OPERATIONS_MASTER_USER = {
  email: "adminops@nclarity.com",
  password: "Asd123...",
};

export const DEFAULT_DEVICE_TYPE_IDS = {
  ["800Series"]: "ecc824d5-e556-11ef-9354-da17e8da5208",
  ["700Series"]: "ecc83a12-e556-11ef-9354-da17e8da5208",
};

export const TEST_DEVICE_INFO = {
  deviceId: "T10010",
  id: "f8e751b6-8459-4af1-be30-205635402c3a",
};

export const TEST_REGION_ID = "30a74ab3-5193-4277-9a3d-dde8c603a4c7";
export const TEST_DATA = {
  TEST_REGION_ID,
  TEST_CUSTOMER_ID: "dd9eca98-2db3-45bc-b623-8ccdfa0e2fa7",
  TEST_BUILDING_ID: "e0a4b2d7-ae92-499c-b128-d525507357b9",
};
