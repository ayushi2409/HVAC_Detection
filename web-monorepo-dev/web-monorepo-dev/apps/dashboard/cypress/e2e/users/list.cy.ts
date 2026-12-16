describe("Users List Page", () => {
  beforeEach(() => {
    cy.dashboardLoginToken();
  });

  it("renders page correctly with users", () => {
    cy.visit("/account/users");

    // Verify page title
    cy.get("h1").should("contain", "Account Settings");

    // Verify that the "Users" tab is selected (data-state="on")
    cy.get('a[href="/account/users"] [data-state="on"]').should(
      "contain",
      "Users",
    );

    // Verify "Add User" button exists
    cy.get("button").should("contain", "Add User");

    // Check if there are users or no users message
    cy.get(".ag-row").then(($rows) => {
      if ($rows.length > 0) {
        // If there are users, verify table headers
        cy.get(".ag-header-cell-text").should("include.text", "Name");
        cy.get(".ag-header-cell-text").should("include.text", "Email");
        cy.get(".ag-header-cell-text").should("include.text", "Role");
        cy.get(".ag-header-cell-text").should("include.text", "Region");
        cy.get(".ag-header-cell-text").should("include.text", "Last Active");
        cy.get(".ag-header-cell-text").should("include.text", "Status");
      } else {
        // If no users, verify the no data message
        cy.get(".ag-overlay-no-rows-center").should(
          "contain.text",
          "No users found",
        );
      }
    });
  });
});
