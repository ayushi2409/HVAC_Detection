# dashboard-playwright-tests

End-to-end test suite for the dashboard app, using
[Playwright](https://playwright.dev/) (Chromium only).

Its dependencies and scripts live in `apps/dashboard/package.json` — this
folder just holds the test specs and Playwright config.

## Prerequisites

- Node.js 18+ (CI uses Node 24 — see `.github/workflows/playwright.yml`)
- pnpm
- Chromium (installed via Playwright)
- A dashboard test account (`USERNAME` / `PASSWORD`) — specs require a real
  login; see [Authentication](#authentication) below

## Setup

From `apps/dashboard` (or the repo root):

```bash
pnpm install
pnpm exec playwright install chromium
```

## Configuration

`BASE_URL` is set at the project level in `playwright.config.ts`. The rest of
the runtime config lives in `.env`:

| Variable   | Description                         | Default |
| ---------- | ----------------------------------- | ------- |
| `HEADLESS` | Run without UI (`false` to show UI) | `true`  |
| `SLOW_MO`  | Delay between actions (ms)          | `0`     |
| `TIMEOUT`  | Per-test timeout (ms)               | `60000` |
| `WORKERS`  | Parallel workers (CI forces `1`)    | `4`     |
| `USERNAME` | Dashboard login, used by auth setup | —       |
| `PASSWORD` | Dashboard login, used by auth setup | —       |

In CI, `BASE_URL`/`USERNAME`/`PASSWORD` come from repo secrets
(`secrets.BASE_URL`, `secrets.TEST_USERNAME`, `secrets.TEST_PASSWORD`), not
from `.env`.

## Authentication

Specs run against a logged-in session, wired up via three Playwright projects
in `playwright.config.ts`:

1. **`auth-setup`** runs `auth.setup.ts` once: it logs in at `${BASE_URL}/login`
   with `USERNAME`/`PASSWORD` and saves the session to `.auth/user.json`
   (git-ignored).
2. **`authenticated`** depends on that setup project and reuses the saved
   session for every spec except `login.spec.ts`.
3. **`login`** runs `login.spec.ts` on its own, with no stored session, since
   that spec drives the login flow itself.

Playwright always finishes a project's `dependencies` before starting that
project, so login happens exactly once per run regardless of worker count. If
tests fail immediately with a redirect back to `/login`, check
`USERNAME`/`PASSWORD` first. Delete `.auth/user.json` to force a fresh login.

## Project layout

```
active-insights/, customers/, dispatcher/, equipment/, insights/,
jobs-tasks/, notifications/, virtual-pm/    # Specs, grouped by area (*.spec.ts)
auth.setup.ts
login.spec.ts
playwright.config.ts
.env                # Local config (not committed)
```

## Commands

Run from `apps/dashboard`:

```bash
pnpm playwright:test              # Run all tests (headless Chromium)
pnpm playwright:test:headed       # Run with browser UI
pnpm playwright:test:ui           # Playwright UI mode
pnpm playwright:test:debug        # Step-through debugger
pnpm playwright:report            # Open last HTML report
pnpm playwright:codegen           # Record actions into a test
```

Run a single area:

```bash
pnpm exec playwright test --config=playwright/playwright.config.ts equipment
```

## CI

The GitHub Actions workflow (`.github/workflows/playwright.yml`) triggers on
PRs targeting any branch, then checks the workflow's `TARGET_BRANCH` env var
at runtime to decide whether to actually run: if set, only PRs targeting that
branch run tests; if empty, PRs targeting any branch run tests once approved
via review. (The trigger itself can't be scoped by branch in the YAML, since
Actions resolves triggers before it can branch on an env var.)

Tests run across a fixed 2-shard matrix using Playwright's native sharding —
each matrix job runs
`playwright test --config=playwright/playwright.config.ts --shard=<i>/<n>`
directly (not the `pnpm playwright:test` script). Playwright automatically
discovers all spec files and splits them evenly across shards by test count,
so adding a new spec file requires no CI config changes — it's picked up and
balanced automatically on the next run. Each shard uploads a blob report,
which `dashboard-merge-reports` downloads and merges into one HTML report.

This suite runs as its own CI job, independent from the operations suite
(`apps/operations/playwright`).
