describe("Buildings List Page", () => {
  beforeEach(() => {
    cy.dashboardLoginToken();
  });

  it("renders empty page correctly", () => {
    cy.intercept("GET", "**/v3/buildings", {
      statusCode: 200,
      body: {
        data: [],
      },
    }).as("getBuildings");

    cy.visit("/buildings");

    cy.wait(["@getBuildings"]);
    cy.contains("h1", "No buildings added yet").should("be.visible");
    cy.contains("a", "Add Building").should("be.visible");
  });

  it("renders page correctly with buildings", () => {
    cy.intercept("GET", "**/v3/buildings", {
      statusCode: 200,
      body: {
        data: [
          {
            id: "b1",
            name: "HQ",
            address: "123 Main St",
            city: "Anytown",
            state: "CA",
            zipcode: "12345",
            country: "USA",
            longitude: -122.4194,
            latitude: 37.7749,
            regionId: "r1",
            customerId: "c1",
          },
        ],
      },
    }).as("getBuildings");

    cy.visit("/buildings");
    cy.wait(["@getBuildings"]);
    cy.contains("h1", "Buildings").should("be.visible");
    cy.findAllByText("Building name").should("be.visible");
    cy.findByText("HQ").should("be.visible");
  });
});
