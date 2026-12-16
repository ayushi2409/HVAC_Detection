# Quickstart: Raw Device Data in Operations

**Feature**: hub-011-raw-device-data | **Date**: 2026-09-09

How to run the whole feature on a laptop, and how to check each acceptance scenario in the spec.

## 1. Azure resources (created by the backend deploy)

Nothing to do by hand and nothing in `infrastructure`. The recorder is its own Function App, `func-raw-recorder-{env}`, from the new backend app `apps/raw-recorder` (research D-14). Its infrastructure ships first, in `backend` on `feat/DEV-2153-raw-recorder-infra` from `dev`:

1. `apps/raw-recorder/` is scaffolded like `apps/signalwave` (`package.json`, `host.json`, `main.ts` with no functions yet, `env.mjs`, `env.schema.mjs`, `terraform/`), on the newest stable versions of its dependencies and Node 24 (research D-15). Local runs need Node 24 or later and `azure-functions-core-tools` 4.14 or later.
2. `apps/raw-recorder/terraform/main.tf` calls `module "app"` from `terraform/modules/function-app` with no `import` block; `locals.tf` names `func-raw-recorder-development-02`, `func-raw-recorder-staging-02`, `func-raw-recorder-production-01` on the `asp-nodejs-*` plans. `app_insights.tf` declares the app's own component `Insight-raw-recorder-{env}` on the `la-{env}` workspace with a daily cap (research D-16).
3. `apps/raw-recorder/terraform/raw_telemetry_storage.tf` declares the account `stgrawdata{env}{nn}`, the `raw-telemetry` container, and the management policy (delete after 30 days for `raw/` and `gaps/`).
4. `apps/raw-recorder/terraform/event_hub_consumer_group.tf` declares `azurerm_eventhub_consumer_group "raw_recorder"` (`name = "raw-recorder"`) on the ingestion hub in `local.target.eventhub_namespace`.
5. `apps/raw-recorder/terraform/settings.tf` adds `EventHubConnection__fullyQualifiedNamespace`, `RawTelemetryEventHubName`, `RawTelemetryEventHubConsumerGroup`, and `RawTelemetryContainerName` as literals and `RawTelemetryStorageAccountName` as a derived setting. `required-settings.json` lists all five. No secret settings (research D-17). `rbac.tf` grants the app's identity `Azure Event Hubs Data Receiver` on the hub and `Storage Blob Data Contributor` on the container. Prerequisite, once per subscription: the `infrastructure` PR that gives `spn-backend-terraform` Role Based Access Control Administrator (conditioned to three data roles) on the services resource groups, applied with `-target` in `deployments/Subscriptions/Prod/prod/access_setup`.
6. `.github/workflows/deployRawRecorder.yml` (from `deployNexus.yml`, without the migrate jobs) and `.github/workflows/templates/raw-recorder/*.json` deploy the app on push to `dev`, `staging`, and `main`.
7. `apps/api/terraform/data.tf` adds `data "azurerm_storage_account" "raw_telemetry"` and `data "azurerm_storage_container" "raw_telemetry"`; `settings.tf` derives `RAW_TELEMETRY_ACCOUNT_NAME` and adds the three literals; `rbac.tf` grants the API's identity `Storage Blob Data Reader` on the container (PR 3).
8. Read the plan in the PR checks: eight resources to add for the recorder app (Function App, App Insights component, storage account, container, management policy, consumer group, two role assignments), one role assignment for the API. The API data sources fail until PR 1 has deployed in that environment.

## 2. Backend, locally

```bash
cd backend
pnpm install
```

Start the recorder's test stack (Azurite only, `apps/raw-recorder/tests/docker-compose.yml`):

```bash
cd apps/raw-recorder && docker compose -f tests/docker-compose.yml up -d
```

Local settings for the recorder app (`apps/raw-recorder/local.settings.json`, never committed; copy `local.settings.example.json`):

```json
"EventHubConnection__fullyQualifiedNamespace": "eh-namespace-development-02.servicebus.windows.net",
"RawTelemetryEventHubName": "eh-development-02",
"RawTelemetryEventHubConsumerGroup": "raw-recorder",
"RawTelemetryStorageAccountName": "devstoreaccount1",
"RawTelemetryStorageConnection": "UseDevelopmentStorage=true",
"RawTelemetryContainerName": "raw-telemetry"
```

`RawTelemetryStorageConnection` is the dev-only Azurite switch (research D-17); leave it out to write to the real dev store with your `az login` identity, which needs `Storage Blob Data Contributor` on `stgrawdatadevelopment02` and `Azure Event Hubs Data Receiver` on `eh-development-02`.

Local settings for the API (`apps/api/.env`, never committed; ask which env if unsure):

```
RAW_TELEMETRY_ACCOUNT_NAME=devstoreaccount1
RAW_TELEMETRY_STORAGE_CONNECTION=UseDevelopmentStorage=true
RAW_TELEMETRY_CONTAINER_NAME=raw-telemetry
RAW_TELEMETRY_HISTORY_START_AT=2026-09-01T00:00:00Z
RAW_TELEMETRY_RETENTION_DAYS=30
```

Run the tests:

```bash
pnpm --filter @nclarity/raw-recorder test          # unit
pnpm --filter @nclarity/raw-recorder test:int      # recorder against Azurite
pnpm --filter @nclarity/api test                   # controller + use case
```

Quality gate before the PR: `pnpm typecheck && pnpm lint && pnpm format:fix`.

Seed a few raw blobs for manual checks (the integration test fixtures do this; or run the recorder locally with `func start` and publish a fixture to the dev hub).

Call the endpoint:

```bash
curl -s "http://localhost:3000/v3/device/P12345/raw-telemetry?limit=5" \
  -H "Authorization: Bearer $TOKEN" | jq '.data[0] | {receivedAt, platform, parseStatus, sizeBytes}'
```

## 3. Web, locally

```bash
cd web-monorepo && pnpm install
pnpm --filter operations dev
```

Point `NEXT_PUBLIC_API_URL` at the local API or at `api.dev.nclarity.com` once the endpoint is deployed there. Open `/devices/P12345`, click **Raw Data**.

## 4. Acceptance walk-through

| Spec scenario | How to check |
| --- | --- |
| US1-1 newest message within 5 s | Open Raw Data on a device that reported in the last hour; time to first row. |
| US1-2 Pulse 2.0 payload unchanged | Expand a row; compare `type`, `metadata`, `logs` keys with the firmware fixture. |
| US1-3 Pulse 1.0 telemetry vs envelope | Open a `T`/`P` IoT Central device; the payload is the `telemetry` object; envelope fields sit in the metadata strip. |
| US1-5 scroll paging | Scroll to the bottom; the next 20 rows append; keep going until the footer names the history start or the retention limit. |
| US1-6 empty window | Open a device quiet for more than 24 hours; the empty state names `latestReceivedAt` and jumps to it. |
| US1-7 / US1-8 history start | Scroll back to `RAW_TELEMETRY_HISTORY_START_AT`; the footer states the start date and stops loading. |
| US2-2 copy | Copy a row; paste; `JSON.parse` succeeds and equals the gunzipped blob content. |
| US2-3 shareable link | Copy `/devices/{id}/raw` (plus `?to=` after a jump); open in a private window; same view over the device page. |
| US2-4 unparsed | Seed a non-JSON blob with `parsestatus=unparsed`; the row shows text and the flag. |
| US3 Follow | Turn Follow on; publish a fixture; the row appears at the top within 90 s; scroll position holds; Follow stops after 30 min idle. |
| Gateway edge | Open an AAON child; rows show only that child's keys, labelled with the gateway id; open the gateway; whole message. |
| Gap edge | Seed a `gaps/` marker in the window; the modal shows the gap band. |
| FR-015 7-day steps | Watch the network tab while scrolling; each request spans at most 7 days and the next one starts where the last ended. |

## 5. Production readiness checks

- `az functionapp show -n func-raw-recorder-<env> -g <services rg>` is `Running`; `az functionapp config appsettings list` for it shows the five settings; the API shows its five new ones (B-III). Nexus settings are unchanged. `az storage account show -n stgrawdata<env><nn>` returns the account and its management policy has the 30-day delete rule.
- App Insights, on the recorder's own component `Insight-raw-recorder-<env>` (not `Insight-<env>`): `customMetrics | where name == "raw-recorder.rawTelemetryRecorder.recorded"` is non-zero every 5 minutes after deploy; `raw-recorder.rawTelemetryRecorder.recordFailed` is zero; `union requests, traces, dependencies | summarize sum(_BilledSize) by itemType` over a day stays well under the component's daily cap (1 GB in production). `RawTelemetryHistoryRequested` is on the API's component, `Insight-<env>`.
- `TelemetryPointsWrittenToInfluxDB` rate unchanged before and after (SC-004, SC-011).
- Set `RAW_TELEMETRY_HISTORY_START_AT` in each environment to the first successful recorder run there.
