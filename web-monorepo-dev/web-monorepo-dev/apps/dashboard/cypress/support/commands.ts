/// <reference types="cypress" />

import { DASHBOARD_TEST_USER, TEST_REGION_ID } from "./testData";
import "@testing-library/cypress/add-commands";

// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
//
// declare global {
//   namespace Cypress {
//     interface Chainable {
//       login(email: string, password: string): Chainable<void>
//       drag(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       dismiss(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       visit(originalFn: CommandOriginalFn, url: string, options: Partial<VisitOptions>): Chainable<Element>
//     }
//   }
// }

Cypress.Commands.add("byTestId" as keyof Cypress.Chainable, (value) => {
  return cy.get(`[data-testid=${value}]`);
});

Cypress.Commands.add("dashboardLogin" as keyof Cypress.Chainable, () => {
  cy.visit("/login");

  cy.byTestId("username-input").type(DASHBOARD_TEST_USER.email);
  cy.byTestId("password-input").type(DASHBOARD_TEST_USER.password);
  cy.byTestId("login-button").click();
});

Cypress.Commands.add("dashboardLoginToken" as keyof Cypress.Chainable, () => {
  cy.session(
    "dashboard-login",
    () => {
      cy.request({
        method: "POST",
        url: "https://api.dev.nclarity.com/v3/authentication/dashboard/login",
        body: {
          password: DASHBOARD_TEST_USER.password,
          username: DASHBOARD_TEST_USER.email,
        },
      }).then((response) => {
        cy.setCookie(
          "token",
          encodeURIComponent(JSON.stringify(response.body.data)),
        );
      });
    },
    {
      validate() {
        cy.getCookie("token").should("exist");
      },
    },
  );
});

Cypress.Commands.add(
  "addBuildingAndCustomer" as keyof Cypress.Chainable,
  () => {
    return cy
      .getCookie("token")
      .should("exist")
      .then((c) => {
        const token = c.value;
        const accessToken = JSON.parse(decodeURIComponent(token)).accessToken;

        cy.request({
          method: "POST",
          url: "https://api.dev.nclarity.com/v3/customers",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          body: {
            name: `Test Customer ${(Math.random() * 1000).toFixed(0)}`,
            representative: "Test Representative",
            phone: "1234567890",
            email: "test@example.com",
            logo: "img",
          },
        }).then((response) => {
          const customerId = response.body.data.id;

          cy.request({
            method: "POST",
            url: "https://api.dev.nclarity.com/v3/buildings",
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            body: {
              name: `Test Building ${(Math.random() * 1000).toFixed(0)}`,
              address: "123 Main St",
              city: "Anytown",
              state: "CA",
              zipcode: "12345",
              country: "USA",
              longitude: -122.4194,
              latitude: 37.7749,
              regionId: TEST_REGION_ID,
              customerId,
            },
          }).then((response) => {
            const buildingId = response.body.data.id;

            return {
              customerId,
              buildingId,
            };
          });
        });
      });
  },
);

Cypress.Commands.add(
  "deleteBuildingAndCustomer" as keyof Cypress.Chainable,
  ({ customerId, buildingId }: { customerId: string; buildingId: string }) => {
    cy.request({
      method: "DELETE",
      url: `https://api.dev.nclarity.com/v3/buildings/${buildingId}`,
    });
    cy.request({
      method: "DELETE",
      url: `https://api.dev.nclarity.com/v3/customers/${customerId}`,
    });
  },
);
