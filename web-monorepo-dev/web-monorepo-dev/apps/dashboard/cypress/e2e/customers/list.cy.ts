describe("Customers List Page", () => {
  beforeEach(() => {
    cy.dashboardLoginToken();
  });

  it("renders empty page correctly", () => {
    cy.intercept("GET", "https://api.dev.nclarity.com/v3/customers", {
      statusCode: 200,
      body: {
        data: [],
      },
    });
    cy.visit("/customers");

    cy.get("h1").should("contain", "No customers added yet");
    cy.get("button").should("contain", "Add Customer");
  });

  it("renders page correctly with customers", () => {
    cy.intercept(
      { method: "GET", url: /\/v3\/customers(\?.*)?$/ },
      {
        statusCode: 200,
        body: {
          data: [
            {
              id: "c1",
              name: "ACME",
              logo: "",
              phone: "+11234567890",
              customerBuildings: [{ id: "b1", name: "HQ" }],
            },
          ],
        },
      },
    ).as("getCustomers");

    cy.visit("/customers");
    cy.wait("@getCustomers").its("response.statusCode").should("eq", 200);
    // allow time for state to settle and component to render
    cy.wait(250);

    cy.get("h1").should("contain", "Customers");
    // Support both DataTable (native <table>) and AG Grid.
    cy.get('[data-cy="customers-table"] table, .ag-root', {
      timeout: 20000,
    }).should("exist");

    cy.get("body").then(($body) => {
      if ($body.find('[data-cy="customers-table"] table').length) {
        // DataTable path
        cy.get('[data-cy="customers-table"] table').within(() => {
          cy.get("tr").should("have.length.at.least", 2);
        });
      } else {
        // AG Grid path
        cy.get(".ag-root", { timeout: 20000 }).should("exist");
        cy.get(".ag-center-cols-container .ag-row", { timeout: 20000 }).should(
          "have.length.at.least",
          1,
        );
      }
    });
  });
});
