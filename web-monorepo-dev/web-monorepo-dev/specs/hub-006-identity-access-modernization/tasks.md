---
description: "Task list for Identity & Access Modernization for nClarity (DEV-460)"
---

# Tasks: Identity & Access Modernization for nClarity

**Input**: Design documents from `specs/hub-006-identity-access-modernization/` (plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md)
**Branch (hub)**: `specs/hub-006-identity-access-modernization` | **Per-repo branches**: `feat/DEV-****-identity-access-modernization` from `dev` in each affected repo (Constitution III, quickstart.md)
**Ticket**: DEV-460

**Tests**: Included. `plan.md`'s Constitution Check (Principle II — Test Discipline) already commits this feature to "TDD: failing tests precede implementation" and names the required contract-test surfaces — that project-level commitment, not a per-task request, is why test tasks appear for every story in every repo.

**Organization**: Tasks are **grouped by repo**, per `docs/propagation-design.md` ADR **D1** (Group tasks by repo, not inline-tagged) — the hub's `tasks.md` is sectioned by repo so slicing for propagation is "copy the section" and roll-up is "this section is this repo." Within each repo section, tasks are ordered Setup → Foundational → user story (priority order) → Polish, matching the story priorities in `spec.md`. Two invariants D1 requires and this file preserves:

- **Global task IDs are never renumbered on slice** — `T012` is the join key between the hub and the repo's own checkbox.
- **Cross-repo dependencies are explicit**, as `(depends: TXXX @ repo)` annotations on the downstream task — list order no longer serializes execution across repos (repos run async), so declared deps are the only thing that does. Same-repo dependencies remain implicit via order, as before.

> **Flag before starting US4** (see `## backend`, T057): `plan.md` states the backend "already contains two POC tracks" at `backend/apps/api/poc/delegated-access/` (trackA/trackB) to promote. A file-path sweep of the current `backend` checkout (2026-06-30) found **no `poc/delegated-access/` directory at all**. T057 exists specifically to resolve this discrepancy (check other branches) before the rest of US4 assumes a greenfield build vs. a promotion.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps to spec.md's user stories (US1–US5)
- **(depends: TXXX @ repo)**: Cross-repo dependency — TXXX must land in `repo` first

---

## Cross-repo dependencies (critical path)

**Global checkpoint**: Setup + Foundational tasks (all repos) complete before any user-story work begins in any repo.

```
T013/T014/T015/T083 (infrastructure: secrets, OIDC app-reg, redirect config, WorkOS environment provisioning)
  → T012/T020/T044–T046 (backend: wire secrets, WorkOS adapter, Google OIDC adapter+endpoints)

T021–T024 (backend: dashboard login + MFA + recovery)
  → T025 (web-monorepo: dashboard login hook/UI)

T044–T046 (backend: Google OIDC adapter+endpoints)
  → T051 (web-monorepo: Operations OIDC redirect)

T040–T041 (backend: mobile-exchange endpoint)
  → T084 (backend: throwaway/sample OAuth client validates it end-to-end)

T059–T062 (backend: delegated-session API)
  → T068 (web-monorepo: Operations start-session UI)

T065 (backend: support-access-records endpoint)
  → T069 (web-monorepo: Dashboard support-access log)

T007/T017 (backend: @nclarityai/contracts scaffold + shared types)
  → T080 (backend: publish)
  → consumed by web-monorepo throughout
```

> **Note (clarified 2026-07-01)**: `mobile-app` is not an affected repo this phase — see `## Deferred` below. T035/T036 (mobile-app UI calling these backend endpoints) move there; the backend endpoints themselves are still built and validated now, via T084.

---

## Story Reference (spans repos — see repo sections below for the actual tasks)

- **US1 — Customer modern sign-in without nClarity-stored passwords (P1) 🎯 MVP**
  Goal: Dashboard customers authenticate through WorkOS via nClarity's own UI; no raw password stored; MFA + recovery available.
  Independent Test: A customer signs in to the Dashboard through WorkOS, optionally enrolls MFA, completes a password reset, and reaches their data — with `uc_users.password` untouched throughout.
  Done when: Dashboard customer sign-in works fully on WorkOS, independently of the other stories.

- **US2 — Secure mobile sign-in (P2)** — **backend foundation only this phase** (clarified 2026-07-01)
  Goal: build and validate the mobile-exchange endpoint and both identity-provider adapters (WorkOS customer, Google staff) that a future v3 mobile app will call via `react-native-app-auth`. The v3 app's actual UI, Keychain/Keystore session storage, and its replacement of the in-app password form are a separate, later ticket — not built here.
  Independent Test: A throwaway/sample OAuth client (not the production mobile app) drives both the customer and staff flows end-to-end against the backend; v2 keeps working on legacy auth throughout, unaffected.
  Done when: US1 and US2's backend foundation both work independently; the mobile-exchange endpoint and Google OIDC staff path are proven correct and ready for a future mobile-app ticket to consume.

- **US3 — Staff sign-in with company identity and role-based permissions (P3)**
  Goal: Staff authenticate to Operations (and mobile staff path) via Google Workspace OIDC; group membership drives access and role server-side, replacing the `isOpsUserGuard` blanket bypass.
  Independent Test: A staff member in an authorized group signs in and sees only their group's actions; removing them from the group revokes access within the SLA.
  Done when: US1–US3 all work independently; staff RBAC gap is closed.

- **US4 — Delegated support access replacing shared accounts (P4)**
  Goal: A named staffer can act on behalf of a specific customer user via a time-limited, reason-required, attributable, revocable delegated session — eliminating shared `support+*` accounts.
  Independent Test: A staffer starts a delegated session with a reason, performs an attributed action clamped to the target's permissions, the session auto-expires (or is revoked mid-session on group removal), and the customer can view the access record.
  Done when: US1–US4 all work independently; no shared support accounts remain reachable.

- **US5 — Credential migration and cutover with a fallback window (P5)**
  Goal: Every existing user is pre-provisioned into the new identity model with minimal friction; legacy mobile auth keeps working through a fallback window; nothing is permanently locked out.
  Independent Test: An existing user is migrated automatically, receives cutover communication, signs in under the new model, and a still-installed legacy mobile version keeps authenticating until the window closes.
  Done when: All five user stories are independently functional; legacy credential paths have a defined retirement point.
  Note (spec.md): P5 is co-planned/co-delivered with P1, not strictly sequenced after P4 — it can start as soon as US1 lands, in parallel with US2–US4.

---

## web-monorepo

### Setup

- [X] T002 [P] Create branch `feat/DEV-****-identity-access-modernization` from `dev` in `web-monorepo`

### US1 implementation

- [X] T025 [P] [US1] Update `web-monorepo/apps/dashboard/src/features/login/hooks/useLogin.ts` and `core/services/auth.service.ts` to branch on `mfaRequired` (depends: T021, T022, T023 @ backend)
- [X] T026 [P] [US1] New MFA enrollment/challenge screen in `web-monorepo/apps/dashboard/src/features/login/components/` (depends: T023 @ backend)
- [X] T027 [P] [US1] New password-reset/recovery screen in `web-monorepo/apps/dashboard/src/features/login/components/` (depends: T024 @ backend)
- [X] T028 [US1] Confirm `web-monorepo/apps/dashboard/src/app/(public)/login/page.tsx` offers no social/Google sign-in option (FR-003 negative contract)

### US3 implementation

- [X] T051 [P] [US3] Replace `web-monorepo/apps/operations/src/app/auth/login/page.tsx` and `hook.ts` with the Google OIDC redirect flow (depends: T044, T045, T046 @ backend)
- [X] T052 [P] [US3] Update `web-monorepo/apps/operations/src/core/services/auth.client.ts` and `auth.ssr.ts` for OIDC-based sessions (depends: T046 @ backend)
- [X] T053 [P] [US3] Update `web-monorepo/apps/operations/src/redux/reducers/authentication.js` to reflect group-derived role/permissions (depends: T047 @ backend)

### US4 implementation

- [X] T068 [P] [US4] Delegated-session start UI (reason required) in `web-monorepo/apps/operations/src/` (new component) (depends: T059, T060, T061, T062 @ backend)
- [X] T069 [P] [US4] Customer-visible support-access log + transparency-setting display in `web-monorepo/apps/dashboard/src/` (new component) (depends: T065 @ backend)

---
