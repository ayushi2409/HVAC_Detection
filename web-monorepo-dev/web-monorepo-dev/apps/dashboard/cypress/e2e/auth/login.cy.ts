import { DASHBOARD_TEST_USER } from "../../support/testData";

describe("Login Page", () => {
  it("renders correctly", () => {
    cy.visit("/login");

    cy.byTestId("username-input").should("exist");
    cy.byTestId("password-input").should("exist");
    cy.byTestId("login-button").should("exist");
  });

  it("logs in successfully", () => {
    cy.visit("/login");

    cy.byTestId("username-input").type(DASHBOARD_TEST_USER.email);
    cy.byTestId("password-input").type(DASHBOARD_TEST_USER.password);
    cy.byTestId("login-button").click();

    cy.url().should("contain", "/equipment");
  });

  it("redirects to forgot password page", () => {
    cy.visit("/login");

    cy.contains("Forgot Password?").click();

    cy.url().should("contain", "/forgot-password");
  });

  it("shows error message on empty login", () => {
    cy.visit("/login");

    cy.byTestId("login-button").click();

    cy.contains("Email is required").should("exist");
    cy.contains("Password is required").should("exist");
  });

  it("shows form validation error", () => {
    cy.visit("/login");

    cy.byTestId("username-input").type("false");
    cy.byTestId("login-button").click();

    cy.contains("Invalid email").should("exist");
  });
});
