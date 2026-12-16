describe.skip("Equipment Edit Page", () => {
  let equipmentId: string;
  let deviceId: string;

  beforeEach(() => {
    cy.dashboardLoginToken();
    cy.request({
      method: "POST",
      url: "https://api.dev.nclarity.com/v3/device",
      body: {
        deviceId: `T${Math.floor(Math.random() * 10000).toFixed(0)}`,
        typeId: "ecc824d5-e556-11ef-9354-da17e8da5208",
        corporateId: 4,
      },
    }).then((response) => {
      deviceId = response.body.data.id;
      cy.request({
        method: "POST",
        url: "https://api.dev.nclarity.com/v3/equipment",
        body: {
          deviceId: deviceId,
          buildingId: "45e65995-01e2-4265-b290-6b7fc5cea5bd",
        },
      }).then((response) => {
        equipmentId = response.body.data.id;
      });
    });
  });

  afterEach(() => {
    if (equipmentId) {
      cy.request({
        method: "DELETE",
        url: `https://api.dev.nclarity.com/v3/equipment/${equipmentId}`,
      }).then(() => {
        equipmentId = undefined;
      });
    }
  });

  it("renders correctly", () => {
    cy.visit(`/equipment/${equipmentId}/edit`);

    cy.get("h1").should("contain", "Add equipment");
    cy.get("p").should("contain", "Before an equipment can be added");

    cy.get("button").should("contain", "Continue");
  });
});
