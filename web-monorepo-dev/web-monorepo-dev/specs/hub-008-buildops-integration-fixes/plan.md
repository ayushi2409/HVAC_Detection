# Implementation Plan: BuildOps Integration Fixes — Mapping, Save Feedback & Maintenance Visibility

**Branch**: `specs/hub-008-buildops-integration-fixes` | **Date**: 2026-07-28 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/hub-008-buildops-integration-fixes/spec.md` | **Ticket**: TBD (file DEV-XXXX before implementation; per-repo branches are named from it)

## Summary

Fix the three defects (plus the usability gap) surfaced in the first live-customer BuildOps integration session (2026-07-27), in time for the customer's early-August PM cycle:

1. **Maintenance visibility (P1)** — the job list applies **no status filter at all** today; jobs are dropped by the job-type gate (`jobTypeId: null` ⇒ dropped; `tagType === 'MaintenanceType'` required), by a silent 10,000-record pagination ceiling, and possibly because unscheduled maintenance never appears in BuildOps' `v1/jobs` (spike verifies). Implement one shared "qualifying job" predicate — status ∉ {completed, skipped} — used by both the list and the open-jobs-count badge (which today uses a *different* rule), and make the pull complete (no silent truncation). **Update 2026-07-29: the jobs fetch now exceeds 2 minutes and times out** (the full-tenant pull runs inside every request — BuildOps has no property filter on jobs). The tenant job set moves to the same Redis cache pattern (R9): key per integration, **10-min TTL**, background-refreshed when the user opens the **VPM buildings list** (only for accounts with a connected BuildOps integration), warmed on connect; list + badge read the same cached set with the predicate applied on read; a cold cache returns an explicit "warming" state instead of an in-request pull — no user-facing request ever runs to timeout (FR-024–026, SC-009).
2. **Save feedback (P2)** — the backend save is synchronous and correct; the web cache is the bug: every BuildOps query uses `staleTime: Infinity` and the save mutation never invalidates the asset-mappings query that drives "(x/y Equipment Mapped)" and the vPM unmapped view (delete *does* invalidate it). Fix the invalidation set, add a pending indicator until refetch resolves, and normalize conflict errors (the raw mapping endpoints leak Prisma `P2002` and roll back whole batches silently).
3. **Fuzzy matching (P3)** — the hand-rolled matcher compares **names only** (address is used only as lat/long within a 100 m geo shortcut; the address string is never compared), and a 0.9-substring shortcut makes any "…501 Wando…" candidate beat the right one. Normalize names (case/separator/zero-padding — "PKG01" ↔ "package 01"), add address-string scoring for buildings, return addresses in payloads, and fix the truncated asset candidate set (single-page fetch) that starves the matcher. Equipment matching already re-runs per selected site; also reset stale in-progress selections on site change.
4. **List usability & scale (P4)** — lists took **30+ seconds** to load in the session recording (clarified 2026-07-28). BuildOps endpoints are paginate-only (no filtering), so both catalogs (properties AND assets) move to a **Redis-cached tenant catalog** (per integration, 30-min TTL): warmed on connect/validation, auto-refreshed in the background on each BuildOps-integration-page visit, no manual refresh / no stale-while-revalidate this release. Property picker searches server-side over the cache with paginated results (<2 s; never downloads the ~4,000-property catalog); per-building asset lists are complete cache slices (<5 s) searched client-side; fuzzy suggestions read the same complete copies, so a suggestion always rides the initial fetch. **Both pickers virtualized.** Swap the equipment picker from the unsearchable, deliberately-unsorted Radix `SelectField` to the monorepo's shared searchable/sorted `Combobox`, add a hide-linked toggle, fix truncated names and the hardcoded-empty address.
5. **vPM publish spike** — verify the publish-back path end-to-end on the test tenant (suspected broken, unconfirmed); findings documented, fixes ticketed separately (FR-020).

Technical approach: targeted fixes inside the existing architecture — no new services, no schema migrations, no job persistence (the jobs cache is ephemeral Redis state, not a system of record); the net-new pieces are the Redis caches (catalogs + jobs, existing Redis instance, new keys) and search/pagination parameters on the sites catalog. Full analysis in [research.md](./research.md) (R1–R9); API deltas in [contracts/](./contracts/).

## Technical Context

**Language/Version**: TypeScript (strict) in both repos — backend Node ≥18 (Express, Azure-hosted), web Next.js 14 App Router / React 18 (dashboard app only; operations has zero BuildOps code)
**Primary Dependencies**: backend — Prisma (MySQL), `got`-based BuildOps REST adapter (`packages/adapters/buildops/`, OAuth2 client-credentials + tenantId header, camelcase-keys), Azure Key Vault (integration credentials); web — TanStack React Query v4, `ky` HTTP client, Radix UI + cmdk (`packages/ui` Select/Combobox), zustand (wizard/tab state)
**Storage**: MySQL via Prisma (`Integration`, `BuildOpsSiteMapping`, `BuildOpsAssetMapping`) — **no schema change**; **Redis (existing instance)** gains the per-integration BuildOps caches: property + asset catalogs (30-min TTL) and the tenant job set (10-min TTL) — new use, no new infrastructure; BuildOps jobs are never *persisted* (the job cache is ephemeral, `VpmSession.buildOpsJobId` stays the only durable link); credentials in Key Vault only
**Testing**: Vitest in both repos; backend integration tests on real DB (`apps/api/tests/setup.ts`, `.env.test`); adapter suite includes live-test-tenant tests gated on env credentials. Current coverage on the touched area: **zero** (no tests on `use-cases/integrations/buildops/**`, `fuzzyMatch.ts`, or `get-buildops-jobs`)
**Target Platform**: Azure-hosted backend API (`/v3` Express routes) + dashboard web app (feature-flagged `buildOps-integration`)
**Project Type**: Multi-repo (backend + web-monorepo) — see Affected Repositories
**Performance Goals**: SC-008 (property search results <2 s after typing pause; building's asset list usable <5 s of selection — replacing observed 30+ s loads), SC-009 (job list usable <5 s of building selection on a warm cache; **no jobs request ever times out** — replacing the current >2-min timing-out fetch), SC-005 (find asset in 200+ list <15 s), SC-006 (map a 20+-equipment building <5 min); user-facing requests only ever read Redis — the full-tenant BuildOps pulls happen in background warms, so tenant growth can't reintroduce the timeouts
**Constraints**: BuildOps public REST API v1 is **paginate-only — no server-side filtering on any endpoint** (100/page; `totalCount` authoritative), hence the Redis caches; customer's PM cycle starts early August — P1 lands first; the sole BuildOps customer's tenant is the validation environment (~4,000 properties, 200+-asset sites); accepted staleness windows: 30 min (catalogs), 10 min (jobs); no schedulers/queues introduced (cache warms are request-triggered: connect, integration-page visit, VPM-buildings-list visit — the latter gated on a connected BuildOps integration)
**Scale/Scope**: 2 repos; ~8 backend use-cases + adapter helpers touched (incl. sites-catalog search/pagination + jobs cache); ~7 dashboard components/hooks touched (incl. virtualized pickers + VPM warming state); 5 user stories + 1 spike, 26 FRs (US5 added 2026-07-29: jobs-list availability — co-delivered with US1)

## Constitution Check

*GATE: evaluated against top-level v2.0.0 + `_shared-typescript` + backend + web-monorepo constitutions. Re-checked after Phase 1 (see end of file).*

| Principle | Applies? | How this plan complies |
| --- | --- | --- |
| **I. Spec-Driven Development** | Yes | spec.md approved before this plan; scope changes (e.g. spike outcomes that alter the maintenance-pull source) amend the spec first. `/speckit.analyze` must pass before implement. |
| **II. Security Baseline** | Yes — **finding** | No auth/data-access pattern changes (no security-review gate triggered). BuildOps payloads are an external boundary → responses validated at ingress (existing zod env validation; adapter transforms). **R7: committed test-tenant credentials in `packages/adapters/.env` violate "no secrets in committed history" — rotation + removal is in-scope task work; history handling escalated to maintainer.** |
| **III. Workflow Discipline** | Yes | Implementation branches `feat/DEV-XXXX-buildops-integration-fixes` from `dev` in both repos (ticket to be filed); this hub branch follows hub `specs/hub-NNN` convention. Jira, PR templates, one-line commits per repo norms. |
| **IV. Knowledge Capture** | Yes | Post-merge: Reservoir entries for the BuildOps integration architecture facts established here (no-persistence pull model, matcher behavior, pagination cap) — several were tribal/unknown before this exploration. |
| **T-I. Type Safety** | Yes | Strict TS both repos; fix the web's wrong `BuildOpsJobsResponse` type to match the real wire shape (bare array) rather than casting; no `any` introduction. |
| **T-II. Validated Boundaries** | Yes | BuildOps responses cross a trust boundary — adapter-level shape handling stays; new fields (`status`, `buildOpsSiteAddress`) typed + validated at ingress. |
| **T-III. Quality Gate** | Yes | backend `pnpm format:fix` + type-check; web prettier from repo root (known cwd gotcha); no new lint debt. |
| **T-IV. Observability** | Yes | Structured logs when any pagination/completeness cap is hit (permanent-error class — silent truncation is the failure mode FR-002 kills); conflict 400s logged with entity context, no PII/credentials. |
| **T-V / B-II. Test Discipline** | Yes | Contract tests per [contracts/](./contracts/); integration tests on real DB for mapping upserts/conflicts/idempotency and the qualifying-job predicate; unit suite for `fuzzyMatch` (currently untested); adapter gated tests extended. Tests written to fail first. |
| **B-I. Data Layer** | Yes | No schema change, no raw SQL; upsert semantics preserved (unique constraints are the invariants — see data-model.md). |
| **B-III. Function Apps** | N/A | No Azure Function changes; deploy path unchanged. |
| **W-I. RSC Boundary** | Yes (status quo) | BuildOps UI is client-components-per-existing-design; no new server/client boundary decisions introduced. |
| **W-II. Browser Validation** | Yes | Golden path = quickstart flows 1–4 on both mapping routes before PR. |
| **W-III. Shared-Package Regression** | Yes | Touches `packages/ui` consumers only via existing `Combobox`; if `Combobox` itself changes (truncation/tooltip), regression-check **both** dashboard and operations. |
| **W-IV. Accessibility** | Yes | Picker swap keeps keyboard reachability (cmdk input, Radix popover); search field labelled; WCAG 2.2 AA for modified components. |

**Result**: PASS. No violations requiring Complexity Tracking entries. One pre-existing violation *found* (R7 committed credentials) is remediated, not introduced, by this feature.

## Project Structure

### Documentation (this feature)

```text
specs/hub-008-buildops-integration-fixes/
├── spec.md              # Feature specification (complete)
├── plan.md              # This file
├── research.md          # Phase 0 — R1–R9 + spike checklist
├── data-model.md        # Phase 1 — entities, invariants, payload deltas (no migration)
├── quickstart.md        # Phase 1 — run/verify guide + code map
├── contracts/
│   ├── maintenance-jobs.md      # qualifying-job predicate, list + count endpoints
│   └── mapping-and-matching.md  # save semantics, suggestion payloads, picker UI contract
├── checklists/
│   └── requirements.md  # Spec quality checklist (complete)
└── tasks.md             # Phase 2 (/speckit.tasks — NOT created here)
```

### Affected Repositories

Discovery mode: submodule (`.gitmodules` present, `multi_repo_branching.type = auto`). Eight `refs/` submodules evaluated:

| Repo Path | Type | Affected | Reason |
| --- | --- | --- | --- |
| `refs/backend` | submodule | ✅ heavy | Qualifying-job predicate in `get-buildops-jobs` + `getOpenJobsCountUseCase` (+ possible maintenance-endpoint source per spike); pagination cap removal; **Redis caches — property + asset catalogs (30-min TTL) AND tenant job set (10-min TTL, R9): warm on connect + page-visit triggers; catalog/sites gains server-side search + pagination, catalog/assets served as cache slices, jobs list + count read the cached job set with a cold-cache "warming" response (never an in-request full pull)**; fuzzyMatch normalization + address scoring + payload address field (matching over the cached sets); conflict-error normalization on mapping write paths; vPM publish verification spike (R8); R7 credential rotation/removal; new unit/integration/contract tests |
| `refs/web-monorepo` | submodule | ✅ medium | dashboard only: React Query invalidation fix + pending state + conflict-error surfacing (`useBuildingMapping`, `useBuildingsTab`); equipment picker → `Combobox` + **virtualization on both pickers + debounced remote property search; integration-page visit fires the catalog-refresh call, VPM buildings list fires the jobs-refresh call (only when a BuildOps integration is connected) + renders the cold-cache warming state (R5/R9)**; site-change selection reset; `BuildOpsJobsResponse` type fix; address display. `operations` app untouched (zero BuildOps references — verified) |
| `refs/infrastructure` | submodule | ⛔ no | No infra change: no new env vars, secrets stay in existing Key Vault flow; BuildOps test-tenant secret rotation happens in BuildOps + Key Vault, not Terraform |
| `refs/mobile-app`, `refs/mobile-app-v3` | submodule | ⛔ no | No BuildOps surface on mobile |
| `refs/pulse-data-models` | submodule | ⛔ no | BuildOps types live in the backend adapter, not the shared contracts repo (integration-internal, single consumer) |
| `refs/pulse-ai-guard`, `refs/bwr` | submodule | ⛔ no | Unrelated |

This table is consumed by `/speckit.tasks` to generate per-repo branch setup tasks (`feat/DEV-XXXX-buildops-integration-fixes` from `dev` in both affected repos).

### Source Code (key paths per repo)

```text
backend/ (repo-relative paths)
├── packages/adapters/buildops/
│   ├── helpers/pagination.ts            # 10k silent cap (R2)
│   ├── apis/getJobs|getAssets/…         # jobs client-side property filter; single vs all-pages
│   └── .env                             # R7 — committed creds: rotate + remove
├── apps/api/src/use-cases/buildings/get-buildops-jobs/useCase.ts   # qualifying predicate (R1)
├── apps/api/src/use-cases/integrations/buildops/
│   ├── helpers/fuzzyMatch.ts            # normalization + address scoring (R4)
│   ├── getOpenJobsCountUseCase.ts       # align predicate (R1)
│   ├── syncMappingsUseCase.ts           # conflict guards (R3)
│   ├── site-mappings/…                  # upsert + P2002 normalization; address in payload
│   └── …/asset-mappings/getAssetMappingsUseCase.ts  # getAllAssets fix (R2)

web-monorepo/apps/dashboard/src/ (repo-relative paths)
├── app/(private)/account/(non-buildops)/integrations/…/buildOps/_core/
│   ├── hooks/useBuildingMapping.ts      # invalidation set + pending + site-change reset (R3/R4)
│   ├── hooks/useBuildingsTab.ts         # exact:true fixes; address hardcode (R3/R4)
│   └── components/equipment-mapping-table.tsx  # SelectField → Combobox (R5)
├── app/(private)/virtual-pm/_core/…/job-list.tsx + queries/useBuildOpsJobs.ts  # type fix, status display
└── packages/ui/combobox/components.tsx  # truncation/readability (regression-check both apps)
```

**Structure Decision**: No new structure. Every change lands inside existing modules; the only cross-cutting piece is the shared qualifying-job predicate, which lives beside the jobs use-cases in the backend (single consumer repo — not a pulse-data-models contract).

## Complexity Tracking

> No Constitution violations require justification.

| Violation | Why Needed | Simpler Alternative Rejected Because |
| --- | --- | --- |
| — | — | — |

## Post-Design Constitution Re-Check

*Completed after Phase 1 artifacts (research.md, data-model.md, contracts/, quickstart.md).*

- **I. SDD** — PASS. All design artifacts trace to spec FRs; spike outcomes that change scope (maintenance-endpoint source) route through a spec amendment.
- **II. Security** — PASS with tracked finding. R7 remediation is explicit task work; no new secrets, boundaries validated.
- **T-I/T-II** — PASS. Payload deltas typed at ingress; web type corrected to wire truth.
- **T-IV** — PASS. Truncation events become loud, classified logs.
- **T-V/B-II** — PASS. Contracts enumerate the test surfaces; zero-coverage areas get suites before fixes (fail-first).
- **B-I** — PASS. No migration; invariants documented in data-model.md.
- **W-II/W-III/W-IV** — PASS. Browser validation flows defined in quickstart; Combobox change flagged for dual-app regression; a11y preserved in picker swap.

**Phase 0/1 complete. Ready for `/speckit.tasks`.**
