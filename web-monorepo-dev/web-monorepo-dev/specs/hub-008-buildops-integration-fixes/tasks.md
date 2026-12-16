---
description: "Task list for BuildOps Integration Fixes — Mapping, Save Feedback & Maintenance Visibility"
---

# Tasks: BuildOps Integration Fixes — Mapping, Save Feedback & Maintenance Visibility

**Input**: Design documents from `specs/hub-008-buildops-integration-fixes/` (plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md)
**Branch (hub)**: `specs/hub-008-buildops-integration-fixes` | **Per-repo branches**: `feat/DEV-****-buildops-integration-fixes` from `dev` in each affected repo (Constitution III, quickstart.md)
**Ticket**: DEV-**** — file the Jira ticket before starting T001/T002 and substitute the number in every branch name.

**Tests**: Included. plan.md's Constitution Check (T-V / B-II) commits this feature to fail-first tests, and the touched area currently has **zero** coverage (`use-cases/integrations/buildops/**`, `fuzzyMatch.ts`, `get-buildops-jobs`) — test tasks precede implementation in every story.

**Organization**: Tasks are **grouped by repo**, per `docs/propagation-design.md` ADR **D1** — the hub's tasks.md is sectioned by repo so propagation slicing is "copy the section" and roll-up is "this section is this repo." Two D1 invariants this file preserves:

- **Global task IDs are never renumbered on slice** — the ID is the join key between hub and repo checkboxes.
- **Cross-repo dependencies are explicit** as `(depends: TXXX @ repo)`; same-repo dependencies are implicit via order.

Within each repo section, tasks are phased **Setup → Foundational → US1/US5 → US2 → US3 → US4 → Polish** (US5 rides US1's backend deploy). Per the feature owner's directive, **each user-story phase is a self-contained deliverable unit**: it can be PR'd, reviewed, and deployed on its own with minimal blast radius over the others, and the backend slice of a story always lands before (or independently of) its web slice.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps to spec.md's user stories (US1–US5); SPIKE tasks carry the story they inform
- **(depends: TXXX @ repo)**: Cross-repo dependency — TXXX must land in `repo` first

---

## Cross-repo dependencies (critical path)

```
T005/T006 (backend: Redis catalog cache service + cache-aside reads)
  → T045–T048 (backend: jobs cache + warming semantics)               [US5]
  → T024 (backend: matcher candidates from complete cached sets)      [US3]
  → T028/T029 (backend: catalog endpoints served from cache)          [US4]

T015/T016 (backend: normalized conflict errors on mapping writes)
  → T019 (web: render conflict errors)                                [US2]

T025 (backend: buildOpsSiteAddress in site-mappings response)
  → T027 (web: address display for persisted mappings)                [US3]

T028 (backend: catalog/sites search + pagination)
  → T033 (web: building picker debounced remote search)               [US4]

T031 (backend: catalog refresh trigger)
  → T036 (web: integration page fires background refresh)             [US4]

T046/T048 (backend: jobs endpoint warming state + jobs refresh trigger)
  → T044 (web: VPM buildings list fires jobs refresh + warming UI)    [US5]
```

Everything else is same-repo-ordered or fully independent. **US1 and US2 have no cross-repo blockers in either direction**; US5's only cross-repo edge is T044 (web warming/refresh UI) on T046/T048.

---

## Story Reference (spans repos — see repo sections for the actual tasks)

- **US1 — See every open maintenance job for a mapped building (P1) 🎯 MVP**
  Goal: all non-completed/non-skipped BuildOps maintenance jobs (scheduled, unscheduled, overdue) appear in the building's maintenance list; list and badge count agree; nothing silently truncated.
  Independent Test: quickstart flow 1, steps 1–4 (mixed-status fixture ⇒ exact qualifying set; count == list length; completed job disappears).
  Deliverable unit: backend-only deploy (T007–T012, then T040 post-deploy against the customer tenant); the small web slice (T013–T014) is independent polish on the same story. Co-delivered with US5 — the correctness fix isn't demonstrable while the fetch times out.

- **US5 — The maintenance list is always fast and never times out (P1, co-delivered with US1 — R9, added 2026-07-29)**
  Goal: jobs served from a Redis-cached tenant job set (10-min TTL) — the full-tenant pull that currently exceeds 2 minutes and times out never runs inside a user request; cold cache ⇒ explicit warming state; background refresh triggered from the VPM buildings list, only for accounts with a CONNECTED integration; list and badge read one snapshot.
  Independent Test: quickstart flow 1, steps 2 + 5 (warm-cache list <5 s; refresh fires on the buildings list and not for non-BuildOps accounts; flushed cache ⇒ resolving preparing state, no timeout).
  Deliverable unit: backend (T045–T048; needs foundational T005) deploys with US1's backend; web warming/refresh UI (T044) follows.

- **US2 — Trust that a saved mapping is saved (P2)**
  Goal: after save, every mapping-status view reflects reality without manual reload; processing is visible; conflicts are explicit errors; re-saves are idempotent.
  Independent Test: quickstart flow 2 (save on both routes ⇒ pending indicator ⇒ fresh state; double-save ⇒ no duplicates; cross-claim ⇒ explicit 400).
  Deliverable unit: web cache/UX fix (T017–T018, T020) deploys alone; backend conflict normalization (T015–T016) deploys alone; T019 joins them.

- **US3 — Fuzzy matching that actually finds the match (P3)**
  Goal: buildings matched on normalized name + address (geo shortcut kept); equipment matched across case/separator/zero-padding differences; suggestions computed over complete candidate sets; no low-confidence guesses.
  Independent Test: quickstart flow 3 (session's real cases: 501 Wando ambiguity, 503 Wando Park Boulevard, PKG01↔package 01; correction re-runs equipment matching).
  Deliverable unit: backend matcher work (T021–T025) deploys alone — suggestions simply improve; web slice (T026–T027) is independent; T041 validates flow 3 in the browser.

- **US4 — Work large candidate lists quickly and without pain (P4)**
  Goal: property picker searches server-side over the Redis-cached catalog (<2 s, no full download); asset lists are complete cache slices (<5 s) searched client-side; both pickers virtualized; hide-linked toggle; full names + addresses readable. Caches warm on connect and refresh on integration-page visit (30-min TTL, no manual refresh / no stale-while-revalidate).
  Independent Test: quickstart flow 4 (network tab shows pages not catalogs; SC-008 timings; refresh fires on page revisit without disrupting a session; expiry re-fetches with loading state).
  Deliverable unit: backend cache-served endpoints (T028–T032) deploy behind unchanged response shapes where possible; web picker overhaul (T033–T037) follows.

- **SPIKES** — T004 (US1: how BuildOps represents unscheduled maintenance — **blocks US1 implementation**) and T038 (FR-020: vPM publish verification — independent, fixes ticketed separately).

---

## web-monorepo

> Your local `web-monorepo` checkout (paths below are repo-relative). All BuildOps UI is in `apps/dashboard` (operations has zero BuildOps code — verified). Quality gate: type-check + prettier **run from the repo root** (dashboard cwd corrupts imports). W-II browser validation on both mapping routes before each PR; W-III dual-app regression if `packages/ui` changes.

### Setup

- [ ] T002 [P] Create branch `feat/DEV-****-buildops-integration-fixes` from `dev` in `web-monorepo` (`git checkout dev && git pull && git checkout -b feat/DEV-****-buildops-integration-fixes`)

### US1 — Maintenance job visibility (P1) — deployable unit: independent type/display fix

- [ ] T013 [P] [US1] Fix the wire-shape mismatch: correct `BuildOpsJobsResponse` in `apps/dashboard/src/app/(private)/virtual-pm/_core/types/vpm-session.ts` (lines ~196–205) to the actual bare-array shape and remove the defensive `Array.isArray` guards in `job-list.tsx` (line ~43) and `Sidebar-wrapper.tsx` (lines ~37–40) in favor of the corrected type (T-I: fix the type, don't cast)
- [ ] T014 [US1] Show each job's `status` (and keep `jobTypeName` + `dueDate`) on the job cards in `apps/dashboard/src/app/(private)/virtual-pm/_core/components/sidebar/job-list.tsx` so scheduled/unscheduled/overdue jobs are distinguishable — no client-side status filtering (server owns the rule per contract)
- [ ] T044 [US5] Wire the VPM buildings list to the jobs cache: on mount of the buildings-list view (`building-selector-list.tsx` / the first Virtual PM page), fire the background jobs refresh **only when the account has a CONNECTED BuildOps integration** (FR-025 — non-BuildOps accounts issue zero BuildOps calls); render the cold-cache warming response as a resolving loading state with automatic refetch in `job-list.tsx` + `useBuildOpsJobs.ts` (and the open-jobs badge) — no request may hang to timeout (FR-026, SC-009) (depends: T046, T048 @ backend)

### US2 — Mapping save integrity (P2) — deployable unit: cache/UX fix

- [ ] T017 [US2] Fix the invalidation set in `apps/dashboard/src/app/(private)/account/(non-buildops)/integrations/(buildops)/buildOps/_core/hooks/useBuildingMapping.ts` `onSuccess` (lines ~162–191): invalidate `integrationsKeys.buildopsAssetMappings(effectiveSiteMappingId)` and drop `exact: true` at line ~172; also drop `exact: true` at `useBuildingsTab.ts` lines ~66 and ~233 so "(x/y Equipment Mapped)" and the vPM `isUnmapped` view refetch after every save (FR-005)
- [ ] T018 [US2] Add a visible processing state to the save flow in `useBuildingMapping.ts` + `building-mapping.tsx`: success toast and navigation (`onComplete`/next-building, lines ~184–190) fire only after the invalidated queries have refetched — never while stale data is on screen; save failure shows an explicit error (FR-006/FR-007)
- [ ] T019 [US2] Render backend conflict errors (400 code + message, incl. "no changes were applied") in the mapping wizard and manage-buildings edit routes instead of a generic failure (depends: T015, T016 @ backend)
- [ ] T020 [US2] W-II browser validation of quickstart flow 2 on BOTH routes (wizard and `buildings/[buildingId]?edit=true`): save ⇒ pending ⇒ fresh state without manual reload; double-save idempotent; conflict message rendered; record results in the PR description

### US3 — Fuzzy matching (P3) — deployable unit: selection-state + address display

- [ ] T026 [P] [US3] Reset in-progress asset selections when the building/property selection changes: clear `assetSelections`/`dirtyAssetBuildings` for the building in `useBuildingMapping.ts` `handleSiteChange` (lines ~258–263) so stale prior-site asset IDs can never be submitted (R4-5)
- [ ] T027 [US3] Display the address for persisted mappings: consume the new `buildOpsSiteAddress` from the site-mappings response in `useBuildingsTab.ts` (replace the hardcoded `address: ""`, lines ~144–150) and `building-mapping-row.tsx` (lines ~227–240) so mapped rows show address without a catalog join (depends: T025 @ backend)
- [ ] T041 [US3] W-II browser validation of quickstart flow 3 on the wizard route: the session's real cases (501 Wando ambiguity resolved by address, "503 Wando" ↔ "503 Wando Park Boulevard" proposed, "PKG01" ↔ "package 01" proposed) plus building-correction ⇒ equipment suggestions re-run and prior selections reset; record results in the PR description (depends: T023 @ backend)

### US4 — List scale & pickers (P4) — deployable unit: picker overhaul

- [ ] T033 [US4] Building picker remote search: wire the wizard/edit `Combobox` (`property-row.tsx`, `building-mapping-row.tsx`) and `useBuildOpsMappingSelect.ts` to the paginated `catalog/sites?search=` endpoint with debounced input; results render <2 s of typing pause; empty-result state distinct from in-flight search (FR-018, SC-008) (depends: T028 @ backend)
- [ ] T034 [US4] Equipment picker: replace `SelectField` with the searchable/sorted `Combobox` in `equipment-mapping-table.tsx` (lines ~159–178) — client-side search over the complete asset slice, collator ordering (remove `sortItems={false}`), a user-facing "hide already-linked" toggle (keep the existing same-screen auto-exclusion), `asset.type` as sublabel, full names readable (FR-014–FR-017)
- [ ] T035 [US4] Virtualize both pickers for 100+ entries (smooth scroll, no jank — FR-019): extend `packages/ui/combobox/components.tsx` (or compose a virtualized list within it) and fix option/trigger truncation so full "Name (Address)" strings are accessible; **W-III: regression-check every Combobox consumer in BOTH dashboard and operations** since this touches the shared package
- [ ] T036 [US4] Fire the background catalog refresh when the user visits the BuildOps integration page: call `POST /v3/integrations/buildops/catalog/refresh` (contract-pinned route) from the `buildOps/layout.tsx` (or integrations page) mount path, invisible to the user, never disrupting an in-progress mapping session (FR-022) (depends: T031 @ backend)
- [ ] T037 [US4] W-II browser validation + perf check of quickstart flow 4: network tab shows paged property responses (no full-catalog download), SC-008 timings met (<2 s search / <5 s asset list), 100+-row scroll smooth, refresh-on-revisit verified; record measurements in the PR description

---
