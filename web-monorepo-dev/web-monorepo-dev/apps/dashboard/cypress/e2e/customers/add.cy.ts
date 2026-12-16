describe("Customers Add Page", () => {
  let customerId: string;

  beforeEach(() => {
    cy.dashboardLoginToken();
    cy.intercept("POST", "https://api.dev.nclarity.com/v3/customers", (req) => {
      req.continue((res) => {
        customerId = res.body.data.id;
      });
    });
  });

  afterEach(() => {
    if (customerId) {
      cy.request({
        method: "DELETE",
        url: `https://api.dev.nclarity.com/v3/customers/${customerId}`,
      });
      customerId = undefined;
    }
  });

  it("renders correctly", () => {
    cy.visit("/customers/add");

    cy.contains("Customers / Add customer").should("exist");
    cy.get("button").should("contain", "Save customer");
  });

  it("should add a customer", () => {
    cy.visit("/customers/add");
    const customerName = `Test Customer ${(Math.random() * 1000).toFixed(0)}`;

    cy.get("input[name='name']").type(customerName);
    cy.get("input[name='representative']").type("Test Representative");
    cy.get("input[name='phone']").type("1234567890");
    cy.get("input[name='email']").type("test@example.com");
    cy.get("button[type='submit']").scrollIntoView().click();
    cy.url().should("contain", "/customers");
    cy.contains(customerName).should("exist");
  });
});
