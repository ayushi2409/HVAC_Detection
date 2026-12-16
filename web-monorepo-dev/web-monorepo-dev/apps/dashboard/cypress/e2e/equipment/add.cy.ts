import { TEST_DATA } from "../../support/testData";

describe("Equipment Add Page", () => {
  let equipmentId: string;

  beforeEach(() => {
    cy.dashboardLoginToken();
    cy.intercept("POST", "https://api.dev.nclarity.com/v3/equipment", (req) => {
      req.continue((res) => {
        equipmentId = res.body.data.id;
      });
    }).as("createEquipment");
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

  it.only("renders correctly", () => {
    cy.visit("/equipment/add");

    cy.get("h1").should("contain", "Add equipment");
    cy.get("p").should("contain", "Before an equipment can be added");
    cy.get("button").should("contain", "Continue");
  });

  it("should add equipment with required fields", () => {
    cy.visit("/equipment/add");
    cy.get('[name="customerId"]').should("be.visible");
    cy.get('[name="customerId"]').select(TEST_DATA.TEST_CUSTOMER_ID, {
      force: true,
    });

    cy.get('[name="buildingId"]').should("be.visible");
    cy.get('[name="buildingId"]')
      .select(TEST_DATA.TEST_BUILDING_ID, {
        force: true,
      })
      .should("have.value", TEST_DATA.TEST_BUILDING_ID);
    cy.get('[name="buildingId"]').realClick();

    cy.get('button[type="submit"]').click();
    cy.findByText("Creating equipment");

    // Wait for the API call to complete
    cy.wait("@createEquipment").its("response.statusCode").should("eq", 200);

    // Verify redirection to edit page
    cy.url().should("include", "/equipment/");
    cy.url().should("include", "/edit");
  });

  it("should add equipment with pulse device", () => {
    cy.visit("/equipment/add");

    // Get all available customers and select the first one
    cy.get('[name="customerId"]').then(($select) => {
      // Get the first option value that's not empty
      const firstOptionValue = $select
        .find("option")
        .not('[value=""]')
        .first()
        .val();

      if (firstOptionValue) {
        cy.get('[name="customerId"]').select(firstOptionValue.toString());
      }
    });

    // Wait for buildings to load after customer selection and select the first one
    cy.get('[name="buildingId"]').should("be.visible");
    cy.get('[name="buildingId"]').then(($select) => {
      // Get the first option value that's not empty
      const firstOptionValue = $select
        .find("option")
        .not('[value=""]')
        .first()
        .val();

      if (firstOptionValue) {
        cy.get('[name="buildingId"]').select(firstOptionValue.toString());
      }
    });

    // Select a pulse device if available
    cy.get("body").then(($body) => {
      if ($body.find('[name="deviceId"]').length > 0) {
        cy.get('[name="deviceId"]').then(($select) => {
          // Get the first option value that's not empty
          const firstOptionValue = $select
            .find("option")
            .not('[value=""]')
            .first()
            .val();

          if (firstOptionValue) {
            cy.get('[name="deviceId"]').select(firstOptionValue.toString());
          }
        });
      }
    });

    // Submit the form
    cy.get('button[type="submit"]').click();

    // Wait for the API call to complete
    cy.wait("@createEquipment").its("response.statusCode").should("eq", 200);

    // Verify redirection to edit page
    cy.url().should("include", "/equipment/");
    cy.url().should("include", "/edit");
  });

  it("should navigate back to equipment list when cancel is clicked", () => {
    cy.visit("/equipment/add");

    // Click the cancel button
    cy.contains("Cancel").click();

    // Verify redirection to equipment list
    cy.url().should("include", "/equipment");
    cy.url().should("not.include", "/add");
  });
});
