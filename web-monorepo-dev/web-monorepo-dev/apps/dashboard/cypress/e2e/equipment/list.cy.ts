describe("Equipment List Page", () => {
  beforeEach(() => {
    cy.dashboardLoginToken();
  });

  it("renders correctly empty page correctly", () => {
    cy.intercept("GET", "https://api.dev.nclarity.com/v3/equipment", {
      statusCode: 200,
      body: {
        status: "OK",
        data: [],
        pagination: { nextCursor: null, hasMore: false, limit: 20 },
      },
    });
    cy.visit("/equipment");

    cy.get("h1").should("contain", "Equipment");
    cy.get("a").should("contain", "Add Equipment");
    cy.contains("No equipment found").should("be.visible");
  });
});
