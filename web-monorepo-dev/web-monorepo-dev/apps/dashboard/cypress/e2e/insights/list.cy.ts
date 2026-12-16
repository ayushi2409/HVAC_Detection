describe("Insights List Page", () => {
  beforeEach(() => {
    cy.dashboardLoginToken();
  });

  it("renders correctly", () => {
    cy.visit("/insights");

    cy.get("h1").should("contain", "Insights");
    cy.findByText("Add Insight").should("exist");
    cy.contains("Name").should("exist");
    cy.contains("Severity").should("exist");
    cy.contains("Dispatcher Action").should("exist");

    cy.get("div").should("have.length.at.least", 1);
  });

  it("should navigate to add insight page", () => {
    cy.visit("/insights");

    cy.findByText("Add Insight").click();

    cy.url().should("contain", "/insights/add");
  });
});
