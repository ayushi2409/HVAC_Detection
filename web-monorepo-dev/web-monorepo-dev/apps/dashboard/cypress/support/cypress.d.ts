export {};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      byTestId(value: string): Chainable<Element>;
      dashboardLogin(): Chainable<void>;
      dashboardLoginToken(): Chainable<void>;
      addBuildingAndCustomer(): Chainable<{
        customerId: string;
        buildingId: string;
      }>;
      deleteBuildingAndCustomer({
        customerId,
        buildingId,
      }: {
        customerId: string;
        buildingId: string;
      }): Chainable<void>;
    }
  }
}
