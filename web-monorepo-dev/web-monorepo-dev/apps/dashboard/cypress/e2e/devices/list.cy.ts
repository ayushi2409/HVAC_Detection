describe("Devices List Page", () => {
  beforeEach(() => {
    cy.dashboardLoginToken();
  });

  it("renders page correctly with devices", () => {
    cy.visit("/devices");

    cy.get("h1").should("contain", "Pulses");
    // Wait for the table or grid to be rendered before checking for its type
    // This avoids race conditions where the check happens before hydration
    cy.get(".ag-root, table").should("exist");

    cy.get("body").then(($body) => {
      if ($body.find(".ag-root").length > 0) {
        // AG Grid is rendered
        cy.get(".ag-center-cols-container .ag-row").should(
          "have.length.at.least",
          1,
        );
      } else {
        // react-table is rendered
        cy.get("table").should("exist").and("be.visible");
        cy.get("table tr").should("have.length.at.least", 2);
      }
    });
  });
});
