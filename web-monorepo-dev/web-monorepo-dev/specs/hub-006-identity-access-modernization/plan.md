# Implementation Plan: Identity & Access Modernization for nClarity

**Branch**: `006-identity-access-modernization` | **Date**: 2026-06-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/006-identity-access-modernization/spec.md` | **Ticket**: DEV-460

## Summary

Replace nClarity's legacy, self-stored-password authentication with a managed identity model across all three surfaces (customer Dashboard, internal Operations console, mobile app) plus the backend API:

- **Customers** authenticate through **WorkOS** (email/password + optional MFA, no social login). The backend stops being the credential system of record; it exchanges credentials with WorkOS and continues to mint its own downstream session JWT so the existing `req.user` contract is preserved.
- **Staff** authenticate through **Google Workspace / Cloud Identity** via OIDC, with **group membership** driving both access and role. This closes the current gap where OpsUsers receive a blanket SuperAdmin permission set and `isOpsUserGuard` short-circuits authorization.
- **Shared "fake" support accounts** (`support+*@nclarity.com`) are replaced by **delegated support sessions** — a named staffer acts on behalf of a specific customer user, time-limited, reason-required, attributable, notify-only transparent, and revocable mid-session. The repo already contains two POC tracks for this (`backend/apps/api/poc/delegated-access/`); this plan promotes one to production.
- **Mobile** ships a **v3** app with an in-app email/password form whose credentials are exchanged with WorkOS (password never persisted), a separate staff sign-in path via Google, and the session stored in OS-backed secure storage (replacing the current AsyncStorage flow that persists raw email+password in plaintext). The frozen **v2** app keeps working on the legacy login endpoint through a fallback window.
- **Migration** pre-provisions every existing user into the new identity services (frictionless — importing existing bcrypt hashes into WorkOS where possible so passwords carry over), communicates the cutover, and retires legacy auth after a defined fallback window governed by a v3-readiness go/no-go checkpoint.

**Technical approach**: minimal-disruption integration. WorkOS/Google become credential authorities at the edge of the existing login use-cases; the backend keeps issuing the session JWT that the rest of the system already understands. Delegated sessions add server-side session state (Redis-backed) because mid-session revocation (FR-022) is impossible with pure stateless JWTs.

## Technical Context

**Language/Version**: TypeScript (strict) across all repos — backend Node ≥18 (CommonJS `.cjs`/`.ts`), web-monorepo Node ≥20 / Next.js 14 (App Router) / React 18, mobile React Native 0.80.3 / React 19 / TypeScript 5.0.4
**Primary Dependencies**: Express + Prisma (MySQL) + Azure Functions (backend); Next.js 14 + Axios/Ky (web); React Native + Redux Toolkit + Redux Persist (mobile). **New**: WorkOS Node SDK (backend — server-side exchange for *both* the web custom-UI login and the mobile BFF code-exchange), Google OIDC client (backend), `react-native-app-auth` + `react-native-keychain` (mobile), Redis client for session/revocation state (backend — Redis already provisioned). Note: the web Dashboard builds its **own** WorkOS UI (no AuthKit hosted SDK); mobile v3 uses the WorkOS **hosted** page via react-native-app-auth (R1, revised 2026-06-26)
**Storage**: MySQL via Prisma (`uc_users`, `ops_users`, `accounts`); InfluxDB (telemetry, unaffected); Redis (new use: delegated-session + revocation state); **WorkOS** becomes system of record for customer credentials; **Google Workspace / Cloud Identity** system of record for staff identity & groups
**Testing**: Vitest with **real database** integration tests (backend, `tests/setup.ts`, `.env.test`); existing auth test utilities (`createUserToken`, `createOpsUserToken`). WorkOS/Google mocked only at the external process boundary (permitted by Constitution II). Contract tests for the backend↔web↔mobile auth API and for the WorkOS/Google boundaries.
**Target Platform**: Azure-hosted backend (Express app + Azure Function apps); web (Vercel/Azure-hosted Next.js); mobile iOS 12+ / Android API 25+
**Project Type**: Multi-repo (web + mobile + backend API + infrastructure) — see Affected Repositories
**Performance Goals**: Auth flows interactive (<2s p95 perceived sign-in); staff access revocation propagates within **≤15 minutes** of directory/group removal (SC-003)
**Constraints**: No raw customer/staff passwords stored in nClarity systems after cutover (FR-004, SC-004/005); no social login for customers (FR-003); in-flight API requests complete on expiry, only new requests rejected (FR-034); frozen v2 app cannot be modified (FR-009/FR-032); auth changes require security review before merge (Constitution V)
**Scale/Scope**: Existing customer base across all `accounts` (Corporate orgs) + nClarity staff; 4 codebases touched; ~6 backend auth use-cases refactored + new delegated-session subsystem; 2 web apps re-platformed onto managed identity; 1 net-new mobile app version (v3)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design (see end of file).*

| Principle | Applies? | How this plan complies |
| --- | --- | --- |
| **I. Type Safety (NON-NEGOTIABLE)** | Yes | All work is in strict-TS repos. New auth contracts (session shapes, delegated-session, migration records) are explicitly typed. Cross-repo auth types live in the shared contracts package (`@nclarityai/contracts`), not duplicated. WorkOS/Google raw payloads are the only `any` boundary and must be parsed/annotated at ingress. |
| **II. Test Discipline** | Yes | Backend integration tests hit real MySQL (existing pattern). WorkOS/Google are external process boundaries → mockable. Contract tests required for: customer auth API, staff auth/OIDC callback, delegated-session API, and migration. TDD: failing tests precede implementation. |
| **III. Observability** | Yes | Auth + delegated-session events emit structured logs (Azure Monitor conventions). The customer-visible support-access record (FR-019/029) is itself an audit artifact. **Hard rule**: logs MUST NOT contain passwords, tokens, or PII — directly relevant because mobile v2 currently persists plaintext credentials. |
| **IV. Code Quality Gates** | Yes | backend + web-monorepo PRs must pass type/lint/format. Mobile-app is not in the constitutionally-gated set but follows its own TS/ESLint. **Feature branches MUST be named `feat/DEV-460-identity-access-modernization`, created from `dev`** in each code repo (not `main`; infrastructure bases off `main` per its own exception). PRs use `.github/pull_request_template.md`. Commits: `scope: why this change` format, short, one-line, imperative, no AI attribution. |
| **V. Security-First (GATE)** | Yes — **central** | This is an authentication + data-access-pattern change, so **every PR MUST undergo security review before merge** (non-negotiable). Secrets (WorkOS API key, Google OIDC client secret) stored in **Azure Key Vault**, never in code/logs/config. Actively addresses OWASP broken access control (staff RBAC) and credential-at-rest (mobile plaintext removal). |

**Result**: PASS. No principle is violated; no entries required in Complexity Tracking. One architectural deviation from the current *pure-stateless-JWT* model — introducing Redis-backed server-side session state for delegated sessions — is **required** by FR-022 (mid-session revocation) and FR-018 (auto-expiry with server authority) and is documented in `research.md` (R4). It does not violate any principle; stateless JWTs remain the mechanism for ordinary sessions.

## Project Structure

### Documentation (this feature)

```text
specs/006-identity-access-modernization/
├── plan.md              # This file (/speckit-plan output)
├── spec.md              # Feature specification (already complete)
├── research.md          # Phase 0 output — decisions R1–R7
├── data-model.md        # Phase 1 output — entities & schema deltas
├── quickstart.md        # Phase 1 output — how to run/verify the new auth locally
├── contracts/           # Phase 1 output — API contracts per surface
│   ├── customer-auth.md
│   ├── staff-auth.md
│   ├── delegated-session.md
│   └── migration.md
├── checklists/
│   └── requirements.md   # Spec quality checklist (complete)
└── tasks.md             # Phase 2 output (/speckit-tasks — NOT created here)
```

### Affected Repositories

Discovery mode: submodule (`.gitmodules` present, `multi_repo_branching.type = auto`). Six candidate submodules evaluated against the spec:

| Repo Path | Type | Affected | Reason |
| --- | --- | --- | --- |
| `backend` | submodule | ✅ heavy | WorkOS + Google OIDC integration in login use-cases; session JWT preserved; **delegated-session subsystem** (promote POC); Redis revocation state; staff RBAC enforcement server-side (replace `isOpsUserGuard` blanket access); Prisma credential-field removal; migration/import scripts; legacy-endpoint retirement + "update required" signal (FR-026) |
| `web-monorepo` | submodule | ✅ heavy | **dashboard**: customer sign-in re-platformed onto WorkOS via nClarity's **own custom UI** calling the WorkOS API server-side (Q2), incl. self-built MFA enrollment/recovery screens, plus the customer-visible support-access log (FR-019/029). **operations**: staff sign-in via Google OIDC, group-driven RBAC gating moved beyond UI-only, delegated-session start UI (reason required) |
| `mobile-app` | submodule | ❌ deferred (2026-07-01) | **Not built this phase.** Original scope (react-native-app-auth integration, secure session storage, v2 removal) is deferred to a separate, later ticket — this feature validates the backend contract it will consume via a throwaway/sample OAuth client instead. v2 frozen (no changes) regardless. |
| `infrastructure` | submodule | ✅ config | WorkOS API key + Google OIDC client secret in **Key Vault**; OAuth redirect URIs / allowed origins per environment; any DNS/app-registration wiring; env var plumbing for backend/web |
| `reservoir` | submodule | ⛔ no | This workspace/knowledge repo. Not a build target; receives knowledge capture post-merge (per pr-ingestion), not feature code. |
| `pulse-ai-guard` | submodule | ⛔ no | Unrelated to identity/auth. |

**Cross-repo shared types**: `@nclarityai/contracts` (consumed by web + backend + mobile for `UserRole` etc.) is **not** a workspace submodule but is the canonical home for new shared auth contracts (session shape, delegated-session DTOs, migration status). Publish/versioning path resolved during `/speckit-tasks`: `backend/packages/contracts` (T007), not `web-monorepo/packages/`. This is a dependency, not an affected submodule.

This Affected Repositories table is consumed by `/speckit-tasks` to generate per-repo feature-branch setup tasks (each named `feat/DEV-460-identity-access-modernization`, branched **from `dev`**, per Constitution III).

### Source Code (key directories per repo)

```text
backend/apps/api/
├── src/controllers/authentication/      # dashboardLogin, operationsLogin, *Token (refactor)
├── src/use-cases/authentication/        # dashboard/login, operations/login (WorkOS/Google edges)
├── src/middlewares/                      # authentication.ts, permissions.ts (server-side RBAC)
├── poc/delegated-access/                 # trackA (RFC 8693) + trackB (WorkOS) — promote to src/
├── scripts/                              # resetSupportPasswords.ts (retire) + new migration/import
└── tests/                                # Vitest, real DB; auth utils

web-monorepo/apps/
├── dashboard/   # (public)/login, features/login, core/services/auth.service.ts, support-access log
└── operations/  # auth/login (→ Google OIDC), permissions enforcement, delegated-session start UI
packages/        # shared @nclarity/* ; new auth/session helpers
```

> **`mobile-app/src/` — deferred (2026-07-01 clarify session), not part of this feature.** Original plan: `screens/auth/` (Signin.tsx v3 WorkOS exchange, staff path, Splash auto-login removal), `redux/` (remove `rememberObj` plaintext), and new secure session storage via `react-native-keychain`. This is the target shape for the separate, later mobile-app-integration ticket; see `research.md` R6/R7 (also flagged deferred).

**Structure Decision**: No new top-level structure is introduced. The feature overlays onto each repo's existing auth modules; the only net-new subsystem is the delegated-session service in `backend` (promoted from `poc/`). Mobile v3 UI work is out of scope this phase (deferred to a separate ticket) — this feature only builds the backend contract it will eventually consume.

## Complexity Tracking

> No Constitution violations require justification. (The Redis-backed delegated-session state is required by FR-022/FR-018 and is documented as decision R4 in `research.md`, not a principle violation.)

| Violation | Why Needed | Simpler Alternative Rejected Because |
| --- | --- | --- |
| — | — | — |

## Post-Design Constitution Re-Check

*Completed after Phase 1 artifacts (`research.md`, `data-model.md`, `contracts/`, `quickstart.md`).*

- **I. Type Safety** — PASS. Data model and contracts define explicit types; shared types routed to `@nclarityai/contracts`; WorkOS/Google payloads parsed at ingress.
- **II. Test Discipline** — PASS. Contracts enumerate the testable surfaces; real-DB integration pattern retained; external IdPs isolated at process boundary.
- **III. Observability** — PASS. Delegated-session audit record is a first-class entity; logging exclusions for secrets/PII codified in research R4.
- **IV. Code Quality Gates** — PASS. No change to the gate set; branches named `feat/DEV-460-identity-access-modernization`, from `dev`.
- **V. Security-First** — PASS (gated). Security review is an explicit per-PR gate; secrets in Key Vault; OWASP access-control and credential-at-rest addressed by design. No new violations introduced by the design.

**Phase 0/1 complete. Ready for `/speckit-tasks`.**
