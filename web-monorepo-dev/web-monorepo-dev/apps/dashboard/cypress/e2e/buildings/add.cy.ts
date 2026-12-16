describe("Buildings Add Page", () => {
  let buildingId: string;

  before(() => {
    cy.dashboardLoginToken();
  });

  beforeEach(() => {
    cy.intercept("POST", "https://api.dev.nclarity.com/v3/buildings", (req) => {
      req.continue((res) => {
        buildingId = res.body.data.id;
      });
    });
  });

  afterEach(() => {
    if (buildingId) {
      cy.request({
        method: "DELETE",
        url: `https://api.dev.nclarity.com/v3/buildings/${buildingId}`,
      });
      buildingId = undefined;
    }
  });

  it("renders correctly", () => {
    cy.visit("/buildings/add");

    cy.contains("Add New Building").should("exist");
    cy.get("button").should("contain", "Add Building");
  });

  // it.only("should add a building", () => {
  //   cy.visit("/buildings/add");
  //   const buildingName = `Test building ${(Math.random() * 10000).toFixed(0)}`;

  //   cy.get("input[name='name']").type(buildingName);
  //   cy.get("input[name='address']")
  //     .type("2321 Road, Dierks, AR 71833")
  //     .wait(2500)
  //     .type("{enter}");
  //   cy.get("input[name='customerId']")
  //     .scrollIntoView()
  //     .type("Test Customer", { force: true })
  //     .type("{enter}", { force: true });
  //   cy.get("input[name='regionId']").select("Test Region");
  //   // cy.get("input[name='phone']").type("1234567890");
  //   // cy.get("input[name='email']").type("test@example.com");
  //   // cy.get("button[type='submit']").scrollIntoView().click();
  //   // cy.url().should("contain", "/buildings");
  //   // cy.contains(buildingName).should("exist");
  // });
});
