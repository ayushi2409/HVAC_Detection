# Implementation Plan: Raw Device Data in Operations

**Branch**: `specs/hub-011-raw-device-data` | **Date**: 2026-09-09 | **Spec**: [spec.md](./spec.md)
**Ticket**: DEV-2153 (Story) under DEV-1735 (Epic: Pulse 2.0 | Operations tooling)
**Input**: Feature specification from `/specs/hub-011-raw-device-data/spec.md`

## Summary

Ops needs to see what a device sent, not what the platform computed from it. Nothing raw is kept today, and there is no archive to read. The plan adds two halves. A new function, `rawTelemetryRecorder`, in its own Function App `func-raw-recorder-{env}` (backend app `apps/raw-recorder`, research D-14), reads the same ingestion Event Hub as `databaseExporter` on its own consumer group and writes every regular report, as received, as one gzip blob per message to a dedicated Blob Storage account with a 30-day lifecycle rule. The API gains `GET /v3/device/:deviceId/raw-telemetry`, which lists a device's raw messages for a time window, newest first, paged with the hub-009 pagination envelope, and slices gateway messages per attached device. The Operations device page gains a Raw Data modal that reads that endpoint, with time controls, formatted and copyable payloads, a shareable URL, and a polling Follow mode. The new app's own per-app Terraform declares the Function App, its App Insights component, the consumer group, the storage account, the lifecycle rule, and the role assignments that let the app's system-assigned identity read the hub and write the store; the API's identity gets read access the same way. No connection string, no key, no Key Vault secret (research D-16, D-17). The `infrastructure` repository changes once, to let the backend deploy identity create those role assignments. The separate app is deliberate: after the Aug 10 2026 incident, in which one misconfigured feature stopped every Nexus function for 16 hours, a Nexus outage must not interrupt capture and a recorder fault must not touch ingestion. The infrastructure PR lands before the recorder code. Reservoir records the store layout and the contract.

## Technical Context

**Language/Version**: TypeScript, strict. `apps/raw-recorder` runs on Node 24 (the newest Node LTS the Azure Functions Linux stack runs in GA; Node 26 is not offered there yet) with the newest stable TypeScript, research D-15. The rest of `backend` and `web-monorepo` stay on their current Node 18 or later pins. HCL (Terraform, azurerm) in `backend/apps/raw-recorder/terraform` and `backend/apps/api/terraform`. GitHub Actions YAML for the new deploy workflow. Markdown in `reservoir`.
**Primary Dependencies**: backend, recorder app — newest stable of each (research D-15; floor as of 2026-09-10): `@azure/functions` 4.16.2 (Event Hub trigger), `@azure/storage-blob` 12.33.0, `zod` 4.6.1, `applicationinsights` 3.16.0 used directly (not through `@nclarity/logger` or `@nclarity/functions`, which pin the 2.x line), `vitest` 5, `typescript` 7; the shared envelope package has no runtime dependencies. backend, API — its existing `@azure/storage-blob` 12.26.0, Zod, `@photostructure/tz-lookup` 11.2.0, `applicationinsights` 2.3.5; no version bump in this feature. web — Next.js App Router, React, TanStack React Query v4 (`useInfiniteQuery`), `ky`, `@nclarity/ui` (`Dialog`, `Button`, `ToggleGroup`, `Popover`, `Tooltip`), Luxon, zustand.
**Storage**: New Azure Blob Storage account per environment (`stgrawdata{env}{nn}`, Standard, LRS, hot), declared in `apps/raw-recorder/terraform/`, one container `raw-telemetry`, one gzip blob per message under `raw/{deviceId}/{yyyy}/{MM}/{dd}/{HHmmssSSS}-{partitionId}-{sequenceNumber}.json.gz`, gap markers under `gaps/{yyyy}/{MM}/{dd}/…`, lifecycle rule deletes blobs older than 30 days. No MySQL schema change. No InfluxDB change.
**Testing**: backend — Vitest unit tests beside the code; recorder integration tests in `apps/raw-recorder/functions/rawTelemetryRecorder/integration-tests/` against the app's own compose stack (Azurite only, `pnpm test:int`); API integration test for the endpoint against Azurite added to the API's test stack. web — `tsc`, ESLint, Prettier, browser validation of the golden path and edge cases (W-II). Terraform — the backend deploy workflow plans and applies `apps/*/terraform` on every deploy; the plan for the new resources is reviewed in the backend PR.
**Target Platform**: Azure Function App `func-raw-recorder-{env}` (new, Linux, Node 24 in every environment, Functions runtime `~4`, own App Insights component `Insight-raw-recorder-{env}` on the environment's Log Analytics workspace, on the shared `asp-nodejs-{env}` plan, not VNet-integrated in any environment: it reaches only public endpoints with identity auth, and the deploy identity has no join permission on the VNet subnets, research D-14), Azure App Service (API), Azure Container Apps (Operations web). Nexus itself is not changed.
**Project Type**: Multi-repo web service plus web application.
**Performance Goals**: Newest message visible within 5 s p95 (SC-001); a 24-hour window loaded within 30 s p95 (SC-002); telemetry pipeline latency and throughput unchanged (SC-004, SC-011).
**Constraints**: Raw copy written off the telemetry hot path (FR-025, FR-030). 30-day retention enforced by the store (FR-031). One request spans at most 7 days (FR-015). No new secret in any repository or app setting: identity-based access everywhere this feature connects (FR-028, research D-17). Payload returned as the exact received text (FR-006, FR-020).
**Scale/Scope**: Every telemetry device in the fleet. Pulse 2.0 reports arrive as one gzip JSON message per device every 15 minutes at most, holding up to 15 one-minute samples (about 10 to 20 KB decompressed). Pulse 1.0 messages are small flat objects through the IoT Central export envelope. Order of magnitude: a few hundred thousand blobs per day, a few GB per day, bounded by the 30-day rule.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The union of the top-level constitution, `_shared-typescript.md`, `backend.md`, and `web-monorepo.md` applies. The strictest rule wins. `infrastructure.md` does not apply: nothing lands in that repository (research D-13). The Azure resources the backend declares follow its spirit anyway: the plan is reviewed before apply, the account is dedicated so its key has a bounded blast radius, and no secret is written to `.tf`.

| Principle | Status | How the plan satisfies it |
| --- | --- | --- |
| I. Spec-Driven Development | Pass | Spec approved through `/speckit.specify` and `/speckit.clarify` on 2026-09-09. Plan and tasks derive from it. `/speckit.analyze` runs before `/speckit.implement`. |
| II. Security Baseline | Pass, review required | Storage keys never enter a repository or a Key Vault: Terraform derives them from the storage account resource into app settings at deploy time, the pattern the backend already uses for `BackendStorageConnectionString`. Query parameters are validated with Zod. The raw payload is never parsed for execution, is stored and returned as text, and is rendered as text in React. The new endpoint sits behind `permissionsMiddleware('device.read')` and `deviceAuthorizationMiddleware`, like the device events endpoint. This is a new data-access pattern (ingestion writes to a store it did not write to before; the API reads from it), so a security review before merge is a task in the backend section. |
| III. Workflow Discipline | Pass | Implementation branches: `feat/DEV-2153-raw-device-data` from `dev` in `backend` and `web-monorepo`; from `main` in `reservoir`. Commits `scope: why`, no AI credits. PR templates per repo. |
| IV. Knowledge Capture | Pass | Reservoir tasks record the store layout, the recorder, the endpoint, and the gotchas found in research (stale capture declaration in Terraform, stale `telemetry-history-storage` service). |
| T-I Type Safety | Pass | Strict TypeScript. The payload crosses the boundary as `unknown` text; no `any`. Response types live beside the controller and in the web client, as the device events endpoint does today. `pulse-data-models` is not touched, because no device-side schema changes. |
| T-II Validated Boundaries | Pass | Zod on route params, query params, and the blob metadata read back from storage. The recorder validates only what it needs (device id, enqueued time) and stores the body as received. |
| T-III Code Quality Gate | Pass | `pnpm typecheck`, `pnpm lint`, `pnpm format:fix` in backend; `tsc`, ESLint, Prettier in web. |
| T-IV Observability | Pass | Structured logs, once per batch in the recorder. The recorder reports to its own App Insights component `Insight-raw-recorder-{env}` with a daily cap (research D-16); the API keeps `Insight-{env}`. App Insights custom metrics `raw-recorder.rawTelemetryRecorder.recorded`, `raw-recorder.rawTelemetryRecorder.recordFailed`, and event `RawTelemetryHistoryRequested` with device, window, elapsed ms, and count, using `properties` (not `contextObjects`, which App Insights discards). No payload content in logs. |
| T-V Test Discipline | Pass | Failing tests first for the recorder, the use case, the controller, and the slicing helper. Integration tests on real Azurite for both the recorder and the endpoint. |
| B-I Data Layer | Pass | No Prisma change. Device and gateway lookups use existing Prisma queries. |
| B-II Integration Test Discipline | Pass | Azurite in `apps/raw-recorder/tests/docker-compose.yml` and in the API test stack; the recorder and the endpoint are tested against it, not against mocks. |
| B-III Azure Function Apps | Pass | New app `apps/raw-recorder` follows the `apps/signalwave` shape: `terraform/{main,locals,data,settings}.tf`, `required-settings.json`, `env.schema.mjs`, `deployRawRecorder.yml`. The Function App, storage account, container, lifecycle policy, and consumer group are created by the same apply (an undeclared setting fails the next deploy). Deploy via OIDC as `spn-backend-terraform`, which holds Contributor on the services resource group. The infrastructure PR deploys before the recorder code, so the first deploy creates an app with no functions registered, which is the intended state. |
| B-IV Knowledge Capture | Pass | API surface change reflected in `reservoir/repos/backend/api-endpoints.md`. |
| W-I RSC Boundary | Pass | The page stays a Server Component. The button, the dialog, the query hook, and the URL sync are `"use client"` leaves under `_core/components/raw-data/`. |
| W-II Browser Validation | Pass | Golden path and edge cases from the spec validated in the browser before the PR opens. |
| W-III Shared-Package Regression | Pass | No change to `packages/shared` or `packages/ui`. If a UI primitive must change, both apps are checked. |
| W-IV Accessibility | Pass | Dialog with focus trap and labelled close; Refresh, Copy link, Follow toggle, row expanders and "load older" keyboard reachable; payload region focusable and announced. |
| Backend-owned Azure resources (no constitution row; noted for the reviewer) | Pass, with note | A dedicated storage account bounds the blast radius of its key. Nexus gets the connection string (write); the API gets the account key (read); both derived by Terraform, nothing in `.tf`, `.tfvars`, or Key Vault. The deploy workflow's plan is the review gate. Managed identity with `Storage Blob Data Contributor` and `Storage Blob Data Reader` is the better end state and is recorded as a follow-up, because neither app uses identity for storage today. Azurite image pinned by digest in the compose file. |

**Gate result before Phase 0**: pass. No violation to justify. Complexity Tracking stays empty.

**Gate result after Phase 1**: pass. Design introduced no new project, no new external service, and no schema change.

## Project Structure

### Documentation (this feature)

```text
specs/hub-011-raw-device-data/
├── plan.md                      # This file
├── research.md                  # Phase 0: decisions D-01 to D-13
├── data-model.md                # Phase 1: Raw Message, Capture Gap, Raw History Page
├── quickstart.md                # Phase 1: run it locally end to end
├── contracts/
│   ├── raw-telemetry-api.md     # GET /v3/device/:deviceId/raw-telemetry
│   └── raw-message-store.md     # blob layout, naming, metadata, gap markers
├── checklists/requirements.md
└── tasks.md                     # Phase 2: /speckit.tasks output, grouped per repo
```

### Affected Repositories

| Repo Path | Type | Reason |
| --- | --- | --- |
| `refs/backend` | submodule | New Function App `apps/raw-recorder` (Terraform, workflow, `rawTelemetryRecorder` function), API `raw-telemetry` endpoint, gateway slicing, settings, tests. Most of the work. |
| `refs/web-monorepo` | submodule | Operations Raw Data modal, query hook, client service, URL state, Follow mode. |
| `reservoir` | not pinned in `refs/` | Knowledge entries for the store, the recorder, the endpoint, and the research gotchas. |
| `infrastructure` | not pinned in `refs/` | One change: `spn-backend-terraform` gains Role Based Access Control Administrator, conditioned to three data roles, on the services resource groups, so app Terraform can assign roles to managed identities (research D-17). Branch from `main`. |

`refs/<repo>` paths identify repos for traceability only. They are read-only SHA pins. Implementation happens in each developer's own clone.

The Function App, its App Insights component, storage account, container, lifecycle rule, Event Hub consumer group, and role assignments are declared in `backend/apps/raw-recorder/terraform/` and created by that app's deploy (research D-13, D-14, D-16, D-17). The `infrastructure` change is a prerequisite grant, not resource ownership.

### Implementation branches

| Repo | Branch | Base | Implementing PR |
| --- | --- | --- | --- |
| `backend` | `feat/DEV-2153-raw-device-data` | `dev` | #272 app and store, #273 recorder, #274 and #276 network fixes, #275 API endpoint, #282 dependency telemetry off, #283 auth guard (all merged 2026-09-11) |
| `web-monorepo` | `feat/DEV-2153-raw-device-data` | `dev` | #237 (merged 2026-09-11) |
| `infrastructure` | `feat/DEV-2153-raw-device-data` | `main` | #50 (merged 2026-09-11) |
| `reservoir` | `feat/DEV-2153-raw-device-data` | `main` | (to be filled) |

### Source Code (key paths per repo)

#### backend

```text
apps/raw-recorder/                                       # NEW Function App, shaped like apps/signalwave (PR 1 = everything except functions/, PR 2 = functions/)
├── package.json                                         # @nclarity/raw-recorder; @azure/functions, @azure/storage-blob, applicationinsights, zod; scripts build/test/test:int/typecheck/lint
├── host.json, tsconfig.json, tsconfig.tests.json, vitest.config.ts, vitest.integration.config.ts
├── main.ts                                              # PR 1: app with no functions; PR 2: app.eventHub('rawTelemetryRecorder', …) on consumerGroup env.RawTelemetryEventHubConsumerGroup
├── env.mjs, env.schema.mjs                              # EventHubConnection, RawTelemetryEventHubName, RawTelemetryEventHubConsumerGroup, RawTelemetryStorageConnection, RawTelemetryContainerName
├── local.settings.example.json                          # committed example; local.settings.json is ignored
├── functions/rawTelemetryRecorder/                      # PR 2
│   ├── impl.ts                                          # handler: decode, identify, upload, gap marker, metrics
│   ├── lib/decodeInbound.ts                             # gzip detection; inflate a copy for metadata; gzip plain bodies; platform + deviceId + deviceTs extraction
│   ├── lib/blobName.ts                                  # raw/{deviceId}/{yyyy}/{MM}/{dd}/{HHmmssSSS}-{partition}-{sequence}.json.gz
│   ├── lib/rawTelemetryStore.ts                         # upload gzip bytes with Content-Encoding and metadata; write gap marker
│   ├── impl.spec.ts                                     # unit tests (decode, naming, metadata)
│   └── integration-tests/recorder.test.ts               # against Azurite: blobs land with metadata; failure writes a gap marker
├── terraform/main.tf                                    # module "app" from ../../../terraform/modules/function-app (no import block: the app is new)
├── terraform/locals.tf                                  # site_name func-raw-recorder-{development-02,staging-02,production-01}; asp-nodejs-*, stgnclr* host storage, la-* workspace, eventhub_namespace, raw_telemetry_storage_account
├── terraform/data.tf                                    # service plan, log analytics workspace, host storage account, namespace listen rule
├── terraform/app_insights.tf                            # azurerm_application_insights Insight-raw-recorder-{env}, workspace-based, daily cap (research D-16)
├── terraform/raw_telemetry_storage.tf                   # azurerm_storage_account stgrawdata{env}{nn}, container raw-telemetry, management policy (delete > 30 d for raw/ and gaps/), network rules
├── terraform/event_hub_consumer_group.tf                # azurerm_eventhub_consumer_group raw-recorder on local.target.eventhub_namespace / the ingestion hub
├── terraform/settings.tf, required-settings.json        # EventHubConnection__fullyQualifiedNamespace, RawTelemetryEventHubName, RawTelemetryEventHubConsumerGroup, RawTelemetryContainerName (literals); RawTelemetryStorageAccountName (derived); no secrets
├── terraform/rbac.tf                                    # role assignments for module.app.principal_id: Event Hubs Data Receiver on the hub, Storage Blob Data Contributor on the container (research D-17)
├── terraform/monitor_alerts.tf                          # log search alert: no successful rawTelemetryRecorder run in 15 min (DEV-2346 pattern); metric alert on raw-recorder.rawTelemetryRecorder.recordFailed
└── tests/docker-compose.yml, tests/start.sh             # azurite only (pinned digest)

.github/workflows/
├── deployRawRecorder.yml                                # copy of deployNexus.yml without the migrate jobs; paths apps/raw-recorder/**, terraform/modules/**
└── templates/raw-recorder/{dev,dev-only,staging,prod}.json   # app-name func-raw-recorder-*, workdir apps/raw-recorder

packages/                                                # shared with Nexus, extracted from apps/nexus/.../parseEventHubMessage.ts
└── (telemetry envelope helpers: gzip magic-byte check, IoT Central envelope detection)   # both apps import; no app imports another app

apps/api/src/
├── controllers/device/listRawTelemetry.ts               # Zod params/query; window rules; envelope
├── controllers/device/index.ts                          # route /:deviceId/raw-telemetry with device.read + deviceAuthorizationMiddleware
├── controllers/device/__tests__/listRawTelemetry.test.ts
├── use-cases/device/list-raw-telemetry/useCase.ts       # resolve device (friendly id), gateway parent, timezone; list page; slice; gaps; meta
├── use-cases/device/list-raw-telemetry/sliceGatewayPayload.ts   # keys containing meta.gatewayInternalId (mirrors MappingAAONSeries selection)
├── use-cases/device/list-raw-telemetry/cursor.ts        # Base64URL {v,k,id,f} per hub-009 pagination.md
├── services/raw-telemetry-storage/RawTelemetryStorage.ts # list day prefixes newest-first, fetch + gunzip page, read gaps, find latest outside window
├── services/telemetry-history-storage/                  # DELETE (stale remnant, see research D-09)
├── env.schema.mjs                                       # RAW_TELEMETRY_ACCOUNT_NAME, RAW_TELEMETRY_CONTAINER_NAME, RAW_TELEMETRY_HISTORY_START_AT, RAW_TELEMETRY_RETENTION_DAYS required; RAW_TELEMETRY_STORAGE_CONNECTION optional, Azurite only
├── terraform/settings.tf, data.tf, required-settings.json  # data.azurerm_storage_account/azurerm_storage_container raw_telemetry; RAW_TELEMETRY_ACCOUNT_NAME derived, the rest literal; no key
└── terraform/rbac.tf                                    # Storage Blob Data Reader for the API identity on the raw-telemetry container (research D-17)
```

#### web-monorepo

```text
apps/operations/src/app/(authorized)/devices/
├── [deviceId]/layout.tsx                                # children + modal parallel-route slot
├── [deviceId]/page.tsx                                  # thin wrapper over DeviceDetails
├── [deviceId]/raw/page.tsx                              # hard navigation or shared link: DeviceDetails + the modal
├── [deviceId]/@modal/(.)raw/page.tsx                    # intercepts the soft navigation from the Raw Data button
├── [deviceId]/@modal/default.tsx, [...catchAll]/page.tsx # empty slot otherwise
├── [deviceId]/_core/components/DeviceDetails.tsx        # former page body, shared by both routes
├── [deviceId]/_core/components/DeviceHeader.tsx         # add <RawDataButton /> beside Device Events and Live Terminal
├── [deviceId]/_core/components/raw-data/
│   ├── raw-data-button.tsx                              # Link to /devices/{id}/raw
│   ├── raw-data-modal-route.tsx                         # server: loads the device, passes device type and gateway to the modal
│   ├── raw-data-modal.tsx                               # "use client"; Dialog after mount; anchor state; ?to= only when pinned; close = back or replace
│   ├── raw-data-dialog.tsx                              # header (device id, device type, gateway), Refresh, Copy link, Follow, grid, footer, empty/gap/loading/error states
│   ├── raw-data-grid.tsx                                # AgTable master/detail, no filters or side bar, scroll paging, full-width gap rows
│   ├── raw-data-columns.tsx                             # Timestamp (device time first, received time muted below it), Message type, FW version, MAC address, Seq, Watts, Size
│   ├── raw-message-detail.tsx                           # expanded row: envelope strip + payload view
│   ├── raw-payload-view.tsx                             # formatted view (parse + 2-space stringify) and exact-text view; copy exact text
│   └── useFollow.ts                                     # 60 s poll into the first page, stops after 30 min idle, keeps the reading row in place
├── [deviceId]/_core/queries/useRawTelemetryQuery.ts     # useInfiniteQuery: cursor inside meta.window, then the previous 7-day window down to history start or retention
├── [deviceId]/_core/utils/rawPayloadSummary.ts          # firmware, mac, seq, watts, log count read from the payload for the columns
└── _core/services/client.ts                             # DeviceService.listRawTelemetry + response types
```

#### reservoir

```text
knowledge/nexus/raw-telemetry-capture.md                 # what raw means per generation, recorder, store layout, retention, gaps, cost
knowledge/INDEX.md                                       # keywords: raw data, raw telemetry, rawTelemetryRecorder, raw-recorder, raw-telemetry endpoint
repos/backend/api-endpoints.md                           # GET /:deviceId/raw-telemetry section
repos/backend/gotchas.md                                 # stale capture in prod Terraform; telemetry-history-storage removed; 64 KB and blob naming notes
repos/web-monorepo/conventions.md                        # URL-addressable modal state pattern introduced here
```

**Structure Decision**: Multi-repo. Backend owns capture, read, and the Azure resources they need; web owns the modal; reservoir owns the record. Each repo section above is the slice `/speckit.tasks` copies when it groups tasks per repo (propagation-design D1).

## Cross-Repo Dependencies (critical path)

```text
backend nexus: terraform creates consumer group + storage account + lifecycle rule; rawTelemetryRecorder deployed (dev → staging → prod)   [history starts here per env]
    → backend api: data source on the account; /raw-telemetry endpoint deployed
    → web-monorepo: Raw Data modal (needs the dev API to answer, or the web e2e goes red)
    → reservoir: knowledge entries after the backend PRs merge
```

- Backend PR 1 (infrastructure) creates the Function App, the consumer group, the storage account, and the lifecycle rule, and declares every setting the recorder will read. It deploys an app with no functions. Backend PR 2 (recorder code) stacks on it and adds nothing to Terraform except alerts.
- The API Terraform reads the account with `data.azurerm_storage_account.raw_telemetry`. That data source fails until the account exists, so PR 1 deploys first in each environment; PR 3 (API) stacks on PR 2.
- `RAW_TELEMETRY_HISTORY_START_AT` is set per environment to the time the recorder first ran there. It is the "history began" date the modal shows. It is a literal setting, not a secret.
- The web modal is developed against the dev API. The web e2e suite builds against `api.dev.nclarity.com`; the endpoint must be live in dev before the web PR opens.

## Rollout

0. Infrastructure PR (`feat/DEV-2153-raw-device-data` from `main`): the RBAC Administrator grant for `spn-backend-terraform`, applied with `-target` in `access_setup`. Nothing else can apply role assignments until this is in.
1. Backend PR 1, infrastructure (`feat/DEV-2153-raw-recorder-infra` from `dev`): `apps/raw-recorder` scaffold with no functions, Terraform for the Function App, App Insights component, storage account, container, lifecycle rule, consumer group, two role assignments, settings, and the deploy workflow. The dev plan in the PR checks shows eight resources to add. Merge to `dev` after step 0 is applied; confirm `func-raw-recorder-development-02` is `Running` with zero functions and `stgrawdatadevelopment02` exists with its policy; then staging.
2. Backend PR 2, recorder (`feat/DEV-2153-raw-device-data` stacked on PR 1): function code, tests, alerts. Merge after PR 1; verify blobs land in dev, then staging. Prod on the next release; set `RAW_TELEMETRY_HISTORY_START_AT` in each env when the recorder is live there.
3. Backend PR 3, API (`feat/DEV-2153-raw-device-data-api` stacked on PR 2): endpoint, tests, data source and settings, delete the stale service.
4. Web PR (modal). Browser validation on dev.
5. Reservoir PR after backend merges.

## Complexity Tracking

No constitution violations. Nothing to justify.
