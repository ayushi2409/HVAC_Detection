# Tasks: Raw Device Data in Operations

**Feature**: hub-011-raw-device-data | **Ticket**: DEV-2153 (Story) under DEV-1735 (Epic) | **Date**: 2026-09-10
**Input**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Organization**: Sectioned by repository (propagation-design D1). Task IDs are global and never renumbered on slice; `TNNN` is the join key between this file and each repository's propagated copy. Within a repository section the phases run Setup → Foundational → user stories in priority order → Polish. Cross-repo dependencies are declared as `(depends: TNNN @ repo)`; same-repo dependencies are implicit in list order. Repositories execute asynchronously; only declared dependencies order them. Tasks T074 to T084 were added on 2026-09-10 when the recorder moved to its own Function App with its own App Insights component and identity-based access (research D-14, D-16, D-17); they keep their ids and sit where they execute.

**Tests**: Included. The constitution requires failing tests first (T-V) and integration tests against real services, not mocks (B-II). Every test task precedes the implementation it covers.

**Format**: `- [ ] TNNN [P?] [USn?] Description with file path`. `[P]` marks a task that touches different files from its neighbours and can run in parallel. `[USn]` labels user-story phases only.

## Cross-repo dependencies (critical path)

```text
infrastructure
  T082 RBAC Administrator grant for spn-backend-terraform ── applied before backend PR 1 merges

backend (three stacked PRs)
  PR 1 infra:    T074 app scaffold ── T075 function app terraform ── T081 app insights ── T003 storage ── T004 consumer group ── T005 settings ── T083 role assignments (depends: T082 @ infrastructure) ── T076 workflow ── T079 deploy to dev
  PR 2 recorder: T078 shared envelope helpers ── T009..T016 recorder ── T017 deploy to dev   [history starts per environment]
  PR 3 API:      T023..T035 endpoint (T084 role assignment depends: T082 @ infrastructure) ── T036 endpoint live on api.dev.nclarity.com
                                            │
web-monorepo                                │
  T040 client service + types (depends: T033 @ backend, contract only)
  T041 query hook ── T043..T054 modal US1 (T054 depends: T036 @ backend)
  T055..T060 US2 ── T061..T064 US3 ── T065..T067 polish

reservoir
  T068..T073 (depends: T038 @ backend, T067 @ web-monorepo)
```

- The infrastructure grant (T082) is the only true prerequisite outside backend: without it the role assignments in PR 1 and PR 3 cannot apply. It is one PR with three resources.
- The backend infrastructure PR lands first among the backend PRs, at the owner's direction: the Function App `func-raw-recorder-{env}`, its App Insights component, the storage account, the consumer group, the role assignments, the settings, and the deploy workflow ship and deploy before any recorder code. The first deploy runs an app with no functions registered; that is the intended state.
- The web client type task (T040) needs only the contract, so web work can start as soon as [`contracts/raw-telemetry-api.md`](./contracts/raw-telemetry-api.md) is final. Browser validation (T054) and the web e2e suite need the endpoint answering on `api.dev.nclarity.com` (T036), because the web e2e builds against the dev API.
- The API's Terraform data source (T023) fails until PR 1 has deployed in that environment (T079). PR 3 stacks on PR 2, which stacks on PR 1.
- Reservoir entries land after the backend PRs merge so they describe shipped behaviour.

---

## web-monorepo

**Branch**: `feat/DEV-2153-raw-device-data` from `dev`. **PR**: one PR for US1–US3, or US1 first and US2+US3 second if review size demands. Browser validation of the golden path and edge cases before the PR opens (W-II). The web e2e suite builds against `api.dev.nclarity.com`, so the endpoint must be live there (T036) before the PR opens.

### Phase 1: Setup

- [x] T039 In your local clone of `web-monorepo` (NOT the hub's `refs/web-monorepo` pin): `git checkout dev && git pull && git checkout -b "feat/DEV-2153-raw-device-data"`

### Phase 2: Foundational

- [x] T040 Add `DeviceService.listRawTelemetry(deviceFriendlyId, { from, to, limit, cursor })` to `apps/operations/src/app/(authorized)/devices/_core/services/client.ts` with `ky`, plus local types `RawTelemetryRow`, `RawTelemetryMeta`, `RawTelemetryPage` mirroring [`contracts/raw-telemetry-api.md`](./contracts/raw-telemetry-api.md) §2, typed beside `ListDeviceEventsResponseData` (no `@nclarityai/contracts` bump) (depends: T033 @ backend, contract frozen)
- [x] T041 (done 2026-09-11 as `useRawTelemetryQuery(deviceId, anchor)`: key `['device', id, 'raw-telemetry', anchor.to | 'latest']`; pages follow the cursor inside `meta.window`, then step to the previous 7-day window until history start or retention, FR-015/FR-016) Add `useRawTelemetryQuery(deviceId, window, options)` in `apps/operations/src/app/(authorized)/devices/[deviceId]/_core/queries/useRawTelemetryQuery.ts` using `useInfiniteQuery` with `getNextPageParam: (last) => last.pagination.nextCursor ?? undefined`, `enabled` only while the modal is open, query key `['device', deviceId, 'raw-telemetry', from, to]`
- [x] T042 [P] (done 2026-09-11: the helpers parse only `?to=` into a pinned anchor and compute the previous 7-day window; `?raw=1` and `from` no longer exist, the modal is addressed by `/devices/{id}/raw`, FR-021) Add the raw-data URL state helpers in `apps/operations/src/app/(authorized)/devices/[deviceId]/_core/utils/rawDataSearchParams.ts`: parse and serialize `?raw=1&from=<ISO>&to=<ISO>`, defaulting to the last 24 hours, clamping `from` to `historyStartsAt` once known

### Phase 3: User Story 1 — See exactly what a device sent, for a chosen time window (P1) 🎯 MVP

**Goal**: A Raw Data button on the device header opens a modal at `/devices/{id}/raw` with an ag-grid table laid out like the IoT Central Raw data tab: the 20 newest messages, older ones on scroll, both timestamps, FW version, MAC address, Seq, Watts, Size, the device type in the header, gateway label, empty, gap, history-start, loading, and error states. No time controls.

**Independent test**: Open `/devices/<Pulse 1.0 id>` and `/devices/<Pulse 2.0 id>` against staging (dev holds no exported IoT Central history), click Raw Data, compare the newest row's payload with the IoT Central raw data tab and the firmware test log respectively: field for field, value for value.

- [x] T043 [P] [US1] (done 2026-09-11 as a server-safe `Link` to `/devices/{deviceId}/raw`, intercepted by the `@modal/(.)raw` route) Create `apps/operations/src/app/(authorized)/devices/[deviceId]/_core/components/raw-data/raw-data-button.tsx` (`"use client"`): a `@nclarity/ui` `Button` labelled "Raw Data" that opens the dialog and writes `?raw=1&from=&to=` with `router.replace`; not gated on the Pulse 2.0 capability the Live Terminal checks (FR-002)
- [x] T044 [US1] (done 2026-09-11; the button only needs the device id, the modal route loads the rest) Add `<RawDataButton />` to the header group in `apps/operations/src/app/(authorized)/devices/[deviceId]/_core/components/DeviceHeader.tsx` beside Device Events, Live Terminal, and Actions (FR-001), passing the device friendly id, `gatewayId`, and the initial modal state from search params
- [x] T045 [US1] (superseded 2026-09-11 by parallel routes: `[deviceId]/layout.tsx` with a `modal` slot, `@modal/(.)raw/page.tsx` for the soft navigation, `raw/page.tsx` for a hard load, both rendering `raw-data-modal-route.tsx`; `page.tsx` is a thin wrapper over `DeviceDetails.tsx`; the Dialog mounts client-side only so the hard-load route hydrates) Read `raw`, `from`, `to` search params in `apps/operations/src/app/(authorized)/devices/[deviceId]/page.tsx` (Server Component stays a Server Component, W-I) and pass them to the header as initial state so a shared link opens the modal (depends on T042)
- [x] T046 [P] [US1] (dropped 2026-09-11: no window presets or date controls, FR-013; the Refresh button lives in `raw-data-dialog.tsx`; the 7-day limit is handled by paging, FR-015) Create `raw-data/raw-data-time-controls.tsx`: presets 1 h / 24 h / 7 d as a `ToggleGroup` plus a custom range in a `Popover` reusing `TelemetryCustomDateRangePopoverContent` from the telemetry panel; disallow a start before `meta.historyStartsAt` (FR-014); when the span exceeds 7 days show the limit and offer the nearest allowed window as a one-click fix (FR-015); a Refresh button (FR-022)
- [x] T047 [P] [US1] (done 2026-09-11 as `raw-data/raw-data-columns.tsx`, ag-grid cells laid out like the IoT Central Raw data tab: Timestamp (device time first, received time muted below it), Message type, FW version, MAC address, Seq, Watts, Size, with `rawPayloadSummary.ts` reading FW/MAC/Seq/Watts from the payload; no platform badge, the device type shows in the header, FR-005) Create `raw-data/raw-message-row.tsx`: received time in `meta.timezone` with UTC on the same row, or UTC only with a note when `timezone` is null (FR-011); `deviceTimestamp` (and `deviceTimestampEnd` when present) with the difference to received time readable at a glance (US1 scenario 4); platform badge `Pulse 1.0 · IoT Central` / `Pulse 2.0 · IoT Hub` (FR-005); for `source: 'gateway'` a label "Slice of gateway <gatewayDeviceId> message" (FR-010); `sizeBytes`; an `unparsed` flag when present (FR-009); collapsed by default, expandable
- [x] T048 [P] [US1] Create `raw-data/raw-data-empty-state.tsx` covering FR-017 and FR-032: no rows in window → say so and show `meta.latestReceivedAt` when present with a jump-to-it action; no raw messages at all → say so and state `meta.historyStartsAt`; window starts before `historyStartsAt` → banner stating the date; help text that live-stream messages are not part of raw history and the Live Terminal shows them
- [x] T049 [P] [US1] (done 2026-09-11 as a full-width ag-grid row) Create `raw-data/raw-gap-band.tsx`: renders each `meta.gaps` entry as a band in the list at its position with "Raw history is missing for this period (<reason>)" so a gap is not read as device silence (FR-018)
- [x] T050 [US1] (done 2026-09-11; the list is an `AgTable` in `raw-data-grid.tsx` with master/detail rows, full-width gap rows, no filters or side bar; 20 newest first, more on scroll or "load older"; the footer names the history start or the retention limit when the list ends; `raw-data-modal.tsx` owns the Dialog and the URL) Create `raw-data/raw-data-dialog.tsx` (`"use client"`) with `@nclarity/ui` `Dialog`: header with device id and window summary, the time controls (T046), the list of rows (T047) newest first, gap bands (T049), empty states (T048), loading skeleton, error state with retry (503 → "raw history is temporarily unavailable"), a "Load older" button driven by `hasNextPage` / `fetchNextPage` and a terminal "Window exhausted" line (FR-016); Escape and labelled close button; focus trap; the payload region focusable and announced (W-IV)
- [x] T051 [US1] (done 2026-09-11: `?to=` is written only while the view is pinned to an earlier point; closing calls `router.back()` from the intercepted route or replaces the URL with the device page from a hard load) Wire `raw-data-button.tsx` → `raw-data-dialog.tsx` → `useRawTelemetryQuery` and keep `?from=&to=` in sync with the controls via `router.replace` without adding history entries
- [x] T052 [P] [US1] (done 2026-09-11: 32 tests in 7 files; column cells and `toGridItems` replace the row and time-control tests) Unit tests beside the components (Vitest + Testing Library, as the events modal does): `rawDataSearchParams` round trip and clamping; row renders both times and the gateway label; empty state picks the right message for each of the three `meta` shapes; time controls refuse an 8-day span and offer the nearest window
- [x] T053 [US1] Quality gate: `pnpm -w typecheck`, `pnpm -w lint`, Prettier; fix everything the gate reports
- [ ] T054 [US1] Browser validation on dev against `api.dev.nclarity.com` (depends: T036 @ backend): US1 scenarios 1–8 from [`spec.md`](./spec.md) plus the gateway, straddled-upgrade, burst, and duplicate edge cases; record the device ids used and screenshots in the PR description (W-II) — dev holds no exported IoT Central history, so validation runs locally against `api.stg.nclarity.com` with P53098; the list version passed on 2026-09-11, the ag-grid version is being re-checked

### Phase 4: User Story 2 — Inspect one message closely and take it with you (P2)

**Goal**: Expand a row to read the payload formatted, copy the exact text, and share the `/devices/{id}/raw` link that restores the open modal over the device page.

**Independent test**: Expand a Pulse 2.0 row, copy, paste into an editor: `JSON.parse` succeeds and equals the device's document with key order and numbers unchanged. Open the copied page URL in a private window: same device, same window, modal open.

- [x] T055 [P] [US2] Create `raw-data/raw-payload-view.tsx`: two tabs, "Formatted" (`JSON.stringify(JSON.parse(payloadText), null, 2)`, key order and numeric text preserved; when `parseStatus === 'unparsed'` show the text as-is with the flag and no Formatted tab, FR-009) and "Exact" (`payloadText` in a `<pre>` with wrapping); a Copy button that writes `payloadText` verbatim to the clipboard via `navigator.clipboard.writeText` and confirms with a toast (FR-019, FR-020)
- [x] T056 [P] [US2] Create `raw-data/raw-envelope-strip.tsx`: for `platform === 'iotCentral'`, render `envelope` fields (`templateId`, `messageSource`, `schema`, `component`, `enrichments`, `enqueuedTime`) as a metadata strip above the payload, never merged into it (FR-007)
- [x] T057 [US2] (done 2026-09-11 as `raw-message-detail.tsx`, the ag-grid detail row) Mount `raw-payload-view.tsx` and `raw-envelope-strip.tsx` inside the expanded state of `raw-message-row.tsx`; expanding one row does not collapse another
- [x] T058 [US2] (done 2026-09-11; the address is `/devices/{id}/raw`, plus `?to=` after a jump) Add "Copy link" to the dialog header in `raw-data-dialog.tsx`: copies `window.location.href`, which already carries `?raw=1&from=&to=` from T051 (FR-021)
- [x] T059 [P] [US2] Unit tests: `raw-payload-view` formatted output round-trips through `JSON.parse` to the source document; copy writes `payloadText` byte-identical; unparsed rows show text and flag; envelope strip lists the envelope fields and none of `telemetry`
- [ ] T060 [US2] Browser validation on dev: US2 scenarios 1–4; paste the copied text into `jq .` and diff against `az storage blob download` + `gunzip` of the same blob — runs against staging, same note as T054

### Phase 5: User Story 3 — Follow a device while it reports (P3)

**Goal**: With Follow on, new messages appear at the top within one reporting interval plus 30 s, the row under the cursor does not move, and Follow turns itself off after 30 idle minutes and says why.

**Independent test**: Follow a Pulse 2.0 device that reports every minute for three minutes: three rows arrive at the top in order with no duplicates; the list stops growing when Follow is off.

- [x] T061 [US3] (done 2026-09-11 as a 60 s poller that merges fresh rows into the first cached page, because the API cursor fingerprints `deviceId, from, to`) Create `raw-data/useFollow.ts`: while on, set `refetchInterval: 60_000` on the query (research D-11), pin `to = now` on each tick, prepend rows whose `id` is not already present (dedupe by `id`), and keep the scroll anchor by recording the first visible row's `id` and offset before render and restoring it after (FR-023, US3 scenario 2)
- [x] T062 [US3] Add the inactivity timer to `useFollow.ts`: 30 minutes without pointer, key, or scroll activity inside the dialog turns Follow off and surfaces the reason "Follow stopped after 30 minutes without activity" (FR-024). Reuse the pattern of `INACTIVITY_TIMEOUT_MS` in `apps/operations/src/app/(authorized)/devices/[deviceId]/_core/hooks/useDeviceStream.ts`
- [x] T063 [US3] (done 2026-09-11; Follow is disabled while the view is pinned to an earlier point) Add a Follow `Switch` to the dialog header in `raw-data-dialog.tsx` with a live-region announcement when new rows arrive and when Follow stops; disable Follow while a custom window with `to` in the past is selected, with a tooltip saying why
- [ ] T064 [US3] Browser validation on dev: US3 scenarios 1–3 with a device reporting every minute; confirm in App Insights that the poll costs one list call per tick — runs against staging, same note as T054

### Phase 6: Polish

- [x] T065 [P] (done 2026-09-11 for Refresh, Copy link, Follow, the grid row expanders and "load older") Accessibility pass on the dialog (W-IV): keyboard reach for time controls, Follow, Copy, Load older; focus returns to the Raw Data button on close; contrast on badges and the gap band
- [ ] T066 [P] Extend the operations e2e suite (the one that builds against `api.dev.nclarity.com`) with one smoke test: open a seeded dev device, click Raw Data, expect at least one row and the window summary. Skip cleanly with a named reason if the dev API is down, so a dev outage does not redden unrelated PRs
- [x] T067 (done 2026-09-11: web-monorepo#237 merged as ce01ac43) Open the PR with the repo's PR template, browser validation evidence from T054, T060, T064, and the parallel-route modal pattern called out for reviewers (it is new to the operations app). Merge to `dev`

---

## Dependencies and execution order

### Story completion order

0. **Infrastructure** (T082): the backend deploy identity can assign the three data roles. Applied before anything below merges.
1. **Backend PR 1** (T001, T074, T075, T081, T003–T006, T083, T076, T077, T079): the recorder app exists in dev and staging with its own App Insights component, its store, consumer group, and role assignments, doing nothing yet.
2. **Backend PR 2** (T002, T078, T007–T017): recording starts, history begins per environment.
3. **Backend PR 3** (T018–T036): the endpoint answers on dev. Together with PR 2 this is the MVP for the platform side.
4. **Web US1** (T043–T054) is the MVP for users. It can be built against the contract from T040 on, and validated once T036 is done.
5. **Web US2** (T055–T060) and **Web US3** (T061–T064) are independent of each other and both depend only on Web US1.
6. **Backend polish** (T037, T038, T080) before the release; **Reservoir** (T068–T073) after both backend and web merge.

### Parallel opportunities

- Backend PR 1: T006, T076, T077 in parallel after T074, T075, T003–T005.
- Backend PR 2: T007, T008, T009, T010 in parallel after T078; then T011–T016 in order.
- Backend PR 3: tests T018–T022 all in parallel; then T023–T032 in order.
- Web US1: T043, T046, T047, T048, T049, T052 in parallel; T044, T045, T050, T051 in order after them.
- Web US2: T055, T056, T059 in parallel.
- Reservoir: T068–T071 in parallel.

### Suggested MVP scope

Backend PR 1 + PR 2 + PR 3 + Web US1. That alone answers "what did this device send at this time" in Operations (SC-006). US2 and US3 follow in the same release; the priority orders the build, not the release (spec US3 note).

## Format validation

All 84 tasks start with `- [ ] TNNN`, carry `[P]` only where files do not overlap, carry `[USn]` only inside user-story phases, and name at least one file path or command. IDs are global across the four repository sections and are not reused; T074–T084 were added after the first cut and keep their ids where they execute.
