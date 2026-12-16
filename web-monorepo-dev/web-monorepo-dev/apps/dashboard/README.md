# @nclarity/dashboard

Client-facing app to manage the customers' information.

## End-to-End Testing

To run end-to-end tests:

```bash
# From the dashboard directory (apps/dashboard)
pnpm e2e:run  # Builds the app, starts it, and runs all tests
```

To run tests with Cypress UI:

```bash
# Start the test server
pnpm e2e:prepare

# In another terminal, open Cypress
pnpm cypress open
```

### Test Structure

Tests are located in the `cypress/e2e/` directory and organized by feature:

- `auth/` - Authentication tests (login, forgot password)
- `buildings/` - Building management tests
- `customers/` - Customer management tests
- `devices/` - Device/Pulse management tests
- `equipment/` - Equipment management tests
- `insights/` - Insights feature tests

You can add more tests by creating new `.cy.ts` files in the appropriate feature directory. Also, if there are missing folders for other routes in the app, please add them as well.

### Test Support Files

- `cypress/support/commands.ts` - Custom Cypress commands like `dashboardLogin()` and `byTestId()`
- `cypress/support/testData.ts` - Test data constants (users, device IDs, etc.)
- `cypress/fixtures/` - Static test data files

When writing new tests, follow the existing patterns and use the custom commands for consistency.

### Custom Commands

The dashboard app includes several custom Cypress commands to simplify test writing:

- `cy.byTestId(value)`: Selects elements by their `data-testid` attribute. Example: `cy.byTestId('login-button').click()`
- `cy.dashboardLogin()`: Performs a standard login using test credentials. This command navigates to the login page, enters credentials, and verifies successful login.

These commands help maintain consistency across tests and reduce code duplication. Use them whenever possible instead of repeating the same sequences of actions.
