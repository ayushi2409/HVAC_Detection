# Research: Raw Device Data in Operations

**Feature**: hub-011-raw-device-data | **Date**: 2026-09-09

Every unknown in the Technical Context is resolved here. Each decision names what was chosen, why, and what was rejected. Code references were verified on 2026-09-09 in the workspace clones of `backend`, `web-monorepo`, and `infrastructure`.

## D-01 Where the raw copy is taken

**Decision**: A new Event Hub–triggered function, `rawTelemetryRecorder`, on the same ingestion hub `databaseExporter` reads (`eh-development-02`, `eh-staging-02`, `eh-production-01`), on a new consumer group `raw-recorder`. It runs in its own Function App, `func-raw-recorder-{env}`, not in Nexus (D-14).

**Rationale**:
- FR-030 requires that keeping the copy cannot delay, block, or fail telemetry processing. A separate function on a separate consumer group has its own checkpoint, its own scaling, and its own failure domain. `databaseExporter` is not touched.
- The ingestion namespaces are Standard tier (`sku = "Standard"`, capacity 6 in prod, 1 in staging and dev), so consumer groups are available. A precedent exists: `azurerm_eventhub_consumer_group "rulesprocessor"` in `infrastructure`'s `event_hub_services.tf` for prod and staging and in `modules/nClarity-app`. This feature declares its consumer group from the backend repository instead (D-13); the resource type and arguments are the same.
- The recorder needs no database. It reads the device id from the `iothub-connection-device-id` system property (Pulse 2.0) or from the IoT Central envelope's `deviceId` (Pulse 1.0), decompresses, and uploads. Gateway expansion is deferred to read time (D-05), so the recorder stays a pure copy.
- Gap detection falls out of the design: a failed batch is a gap the recorder itself knows about and can mark (D-06).

**Alternatives considered**:
- *Inline in `databaseExporter`, fire-and-forget like `dispatchLiveTelemetry`.* Rejected. It shares the invocation's memory (`--max-old-space-size=8186`), its timeout, and its checkpoint with the hot path. A slow storage account would still lengthen the invocation. It also means the exporter re-implements batching for a second store.
- *A second Event Hub Capture into Blob.* Rejected by the feature owner during clarification: capture does not store data anymore, and the transport is not to be read as history. Also, Capture writes Avro in 10-minute windows across all devices, which makes per-device time-window reads a scan.

## D-02 Which messages are excluded

**Decision**: Nothing needs filtering. The Pulse 2.0 one-per-second live stream (`type: 'live'`) never reaches the ingestion hub.

**Evidence**: The API's `LiveDataEventHubConsumer` (`apps/api/src/services/event-hubs/liveDataEventhubConsumer.ts`) reads a different hub, `LIVE_DATA_EVENT_HUB_NAME` (`eh-live-data-development-02`, `eh-live-data-staging-02`, and the production equivalent), through `EventHubConsumerClient` with a blob checkpoint store. Nexus reads only `DatabaseExporterEventHubName`. Firmware confirms the split: `data=report` (up to 15 × 60 s samples) and `data=live` (4-sample batches at 500 ms) are separate message kinds (`reservoir/repos/pulse-firmware-2.0/context.md`).

**Consequence**: FR-032 is satisfied by topology. The recorder still records the `type` field it finds so a misrouted `live` message would be visible, and the API flags any `type: 'live'` record it meets rather than hiding it.

## D-03 The store

**Decision**: A dedicated Azure Blob Storage account per environment (Standard, LRS, hot), container `raw-telemetry`, one gzip blob per message, hierarchical naming by device and UTC day, blob metadata for the row fields, and a lifecycle management rule that deletes blobs older than 30 days under `raw/` and `gaps/`. The account, the container, the rule, and the consumer group are declared in the backend repository's per-app Terraform (D-13). Confirmed by the feature owner on 2026-09-10 after a second round that weighed five more stores and three Event Hub Capture variants (below).

**Rationale**:
- **Retention is native and free.** A lifecycle rule enforces FR-031 with no cleanup job.
- **Cost.** Order of magnitude for production: a few hundred thousand messages a day at 10 to 20 KB each is a few GB a day, a few tens of GB resident under the 30-day rule. Hot LRS storage costs cents per GB-month; write transactions cost cents per 100k. The same volume into InfluxDB Cloud is billed per MB written and per GB-hour stored and lands in the tens to low hundreds of dollars a month, in the same account that serves production telemetry.
- **Blast radius.** The raw copy is an operations aid. It must not share quota, cost, or failure modes with the production time-series store. Reservoir records that the InfluxDB Cloud read path has no retry and that vendor blips already cause cross-domain 5xx (`project_influxdb_cloud_read_no_retry`).
- **No size ceiling.** InfluxDB string fields are capped at 64 KB. A Pulse 2.0 report today is 10 to 20 KB, but the cap would be a silent truncation risk against FR-006. Blob has no such limit.
- **Read shape fits.** The API needs "this device, this window, newest first, paged". Hierarchical naming makes the window a small set of prefix listings, and the page a bounded set of parallel GETs. The API already uses `@azure/storage-blob` (`FileStorageService`, `LiveDataEventHubConsumer`), and Nexus already writes blobs (`telemetryToBlobExporter` via `getBlobStorageClient(env.StorageConnection)`).
- **Isolation from the Functions runtime account.** Reservoir records that the Functions host storage account is already shared by other data (`project_snowflake_export_storage`). A dedicated account keeps host storage healthy and lets network rules be set for this data alone.

**Alternatives considered**:
- *InfluxDB bucket `devices_raw_telemetry` with a 30-day retention rule.* Rejected for cost, the 64 KB field cap, and shared blast radius with production telemetry. It would also need a bucket created by hand in each Influx Cloud org (`influx/influx.template.yml` is applied manually, and the compose test stack creates only `devices_telemetry`).
- *Azure Table Storage.* Rejected. Property values are capped at 64 KB, there is no TTL, and a cleanup job would be needed.
- *MySQL table.* Rejected. The production server is burstable and near its storage ceiling, and IO saturates before CPU (`project_mysql_prod_burstable_limits`).
- *The existing backend storage account.* Rejected for the isolation reasons above; also its network exposure is an open item (DEV-2410).
- *Azure Cosmos DB NoSQL, serverless.* Best query model of the set: per-item TTL, `ORDER BY receivedAt DESC` with a continuation token as the cursor, `latestReceivedAt` in one query, 2 MB items. Rejected on cost and footprint: request units per KB written put a few GB a day at roughly $200 to $400 a month, 10 to 30x the Blob figure, for a new service and a new SDK.
- *Dedicated PostgreSQL Flexible Server with daily partitions.* Good query model (`(device_id, received_at DESC)` index), cheap (a B1ms plus ~150 GB is $30 to $50 a month), `pg` already in the API. Rejected for the first release: Nexus would gain a Postgres driver, retention needs a partition-drop job, a new server needs backups and patching, and burstable IO is the trap Reservoir already records for the production MySQL server. It is the fallback if SQL over raw messages becomes a need.
- *Azure Data Explorer or Fabric Eventhouse.* Native retention, KQL, and ingestion straight from the hub with no recorder code. Rejected: a cluster with a three-figure monthly floor for one operations modal, and a new query language in the API.
- *Log Analytics custom table through a Data Collection Rule.* Rejected: string columns truncate at 32 KB, ingestion is about $2.50 per GB, and staging's workspace already hits its 1 GB daily cap mid-afternoon (`project_staging_log_analytics_daily_cap`).
- *MongoDB through the existing `mongoose` schemas.* Rejected: every schema under `packages/database/databases/mongo/` is `@deprecated` and no app imports them. Reviving a dead dependency is worse than a new store.
- *Redis, Snowflake, longer Event Hub retention.* Rejected: Redis cannot hold 30 days in memory; the Snowflake exporter is batch with per-query credits; Standard Event Hubs cap retention at 7 days and have no per-device index, and the owner ruled out reading the hub as history.

**Event Hub Capture, revisited on 2026-09-10** at the owner's request, because the prod Terraform still declares it (`event_hub_services.tf:37-50`, Avro, 600 s or 300 MB windows, `{Namespace}/{EventHub}/{PartitionId}/{Year}/{Month}/{Day}/{Hour}/{Minute}/{Second}`):

- *Re-enable Capture and read Avro at request time.* Rejected. A 24-hour window is up to 288 Avro files (144 windows × 2 partitions) holding every device's traffic, to download, decode, filter, and sort per request. Capture is also billed at $0.10 per throughput unit hour: about $430 a month at capacity 6 in prod, plus about $73 for each of dev and staging.
- *Capture plus a splitter.* An Event Grid blob-created trigger reads each Avro file once and writes per-device blobs in this layout. Rejected: it pays the same Capture fee and adds the capture window (60 s minimum) to freshness, and the splitter is the recorder under another name. It buys a managed hub-to-blob write and replayable Avro, which can be added later if replay beyond the hub's 7-day retention becomes a need.
- *Platform-native storage routes.* IoT Hub storage route (JSON or Avro, 60 to 720 s batches) for Pulse 2.0 and IoT Central Blob export (JSON, once a minute) for Pulse 1.0. Rejected: two pipelines and two file schemas, IoT Hub base64-encodes a body that is not `application/json` + `utf-8` (Pulse 2.0 bodies are gzip), both write time-first multi-device batches that still need a splitter, the IoT Hub is not managed in our Terraform, and IoT Central export is portal-configured.

The shape under all managed sinks is the same: batch files keyed by time and partition. Interactive per-device reads need a per-device index, and the only choice is where the split happens. The recorder splits at the hub consumer, one hop, no fee, seconds of latency.

Related: the stale `enabled = true` Capture block in prod Terraform stores nothing today. Reconciling that declaration is an open item for the `infrastructure` owners, independent of this feature.

## D-04 Blob naming, metadata, and content

**Decision**: See [`contracts/raw-message-store.md`](./contracts/raw-message-store.md). Summary: `raw/{deviceId}/{yyyy}/{MM}/{dd}/{HH}{mm}{ss}{SSS}-{partitionId}-{sequenceNumber}.json.gz`, UTC from the Event Hub enqueued time, day buckets, gzip body (the received bytes untouched for Pulse 2.0, gzip of the received text for Pulse 1.0); metadata carries `enqueuedTime`, `platform`, `deviceTs`, `deviceTsMax`, `messageType`, `parseStatus`, `sizeBytes`, `partitionId`, `sequenceNumber`, `contentEncoding`. Chosen by the feature owner on 2026-09-10 from the options below.

**Rationale**:
- **Entity first, then time, is what every comparable system does.** Event Hubs Capture, IoT Hub storage routes, IoT Central export, and Kinesis Firehose all write zero-padded UTC time paths; Firehose dynamic partitioning and data lake guidance put the query key (device, customer) before the date so a read prunes to one entity. The device-first prefix is what makes "this device, this window" a small listing instead of a scan.
- **Day is the right grain for our volume.** One device reports at most once a minute, so a day is at most 1,440 names, one listing page. Hour buckets (the managed sinks' grain, because they batch per minute) would cost 24 to 168 list calls per window for no gain. Data lake guidance warns against over-partitioning for the same reason.
- **No hash prefix, no reversed timestamp.** Azure's partition guidance warns against append-only names for small blocks because they concentrate writes on one range. A time-first layout across all devices would do that; device-first spreads writes over thousands of ranges and one device writes once a minute. Reversed timestamps (`MAX - epochMs`) are a Bigtable and HBase row-key idiom for newest-first reads; no mainstream object-store layout uses them, and they make names unreadable in the portal, which matters for an operations store. Reversing one day's names in memory is cheap.
- **Gzip on disk.** Archives store compressed (Capture and IoT Hub write Avro, Firehose offers GZIP). For Pulse 2.0 the stored bytes are literally what the device sent, which is the strongest form of FR-006. Storage falls 5 to 10x. The API inflates on read for a few milliseconds per blob.
- **Metadata carries the row.** The API builds a page from names and metadata and downloads only the bodies it returns.

**Alternatives considered**:
- *Hour buckets* (`.../{dd}/{HH}/{mmssSSS}-...`, the first draft). Rejected: 12x the list calls for the default window, a four-level hierarchy walk for `latestReceivedAt`, no benefit at our per-device rate.
- *Day buckets with reversed time* (`.../{dd}/{9999999999999 - epochMs}-...`). Rejected: saves an in-memory reverse of one day's names at the cost of opaque names.
- *Flat per device with reversed time.* Rejected: a window ending three days ago must skim past three days of names first.
- *One append blob per device-hour (NDJSON).* Rejected: a page means downloading whole hour files, replay appends duplicates, and exact-text copy needs a line index.
- *Blob index tags as the index* (`deviceId`, `receivedAt` tags, `FindBlobsByTags` range queries). Rejected as the primary path: tags are eventually consistent, which conflicts with "newest message within 5 s", and results come back ascending only. Kept in mind as a supplement for `latestReceivedAt` if the hierarchy walk proves slow.
- *Decompressed JSON on disk* (the first draft). Rejected in favour of gzip once the read path was confirmed to inflate anyway.

Sources: [Event Hubs Capture overview](https://learn.microsoft.com/en-us/azure/event-hubs/event-hubs-capture-overview), [IoT Hub endpoints](https://learn.microsoft.com/en-us/azure/iot-hub/iot-hub-devguide-endpoints), [IoT Central export to Blob](https://learn.microsoft.com/en-us/azure/iot-central/core/howto-export-to-blob-storage), [Firehose S3 prefixes](https://github.com/awsdocs/amazon-kinesis-data-firehose-developer-guide/blob/master/doc_source/s3-prefixes.md), [Firehose dynamic partitioning](https://docs.aws.amazon.com/firehose/latest/dev/dynamic-partitioning.html), [Optimize blob partitions](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-performance-blob-partitions), [Bigtable time series schema](https://cloud.google.com/bigtable/docs/schema-design-time-series), [Blob index tags](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-manage-find-blobs), [Event Hubs pricing](https://azure.microsoft.com/en-us/pricing/details/event-hubs/).

## D-05 Gateway messages

**Decision**: Store the gateway message once under the gateway's device id (the transport id). Slice at read time. When the requested device has `gatewayId` set, the use case lists blobs under the gateway's `deviceId` and returns, for each message, the subset of top-level telemetry keys that contain the child's `meta.gatewayInternalId`, plus the message metadata, labelled `source: 'gateway'` with `gatewayDeviceId`. On the gateway's own page the whole message is returned (`source: 'device'`).

**Evidence**: `MappingAAONSeries.mapTelemetry` selects a child's readings with `key.includes(this.gwInternalId)` (`apps/nexus/functions/databaseExporter/lib/exporterContext/mappingStrategies/aaonSeries.ts`). `databaseExporter.impl.ts` expands `device.isGateway` through `getGatewayChildren(cache, device.id)` and runs the workflow per child with the same parsed message. `xDevice.ts` holds `meta.gatewayInternalId`.

**Rationale**: One stored record serves both views (FR-033). The slice is a key selection, never a value change (FR-010, FR-006 exception). The recorder stays database-free.

**Alternative considered**: Fan out at write time, one blob per child. Rejected: it multiplies storage, requires the recorder to query the database, and drifts when children are re-attached.

## D-06 Capture gaps

**Decision**: When an upload fails after the SDK's retries, the recorder writes a gap marker `gaps/{yyyy}/{MM}/{dd}/{partitionId}-{minEnqueuedMs}-{maxEnqueuedMs}.json` with `{ start, end, partitionId, count, reason }`, and tracks `raw-recorder.rawTelemetryRecorder.recordFailed`. If the marker itself cannot be written, the metric still fires and the App Insights alert in `monitor_alerts.tf` pages. The API lists `gaps/` for the requested days and returns them in `meta.gaps` so the modal can say "raw history is missing for this period" (FR-018).

**Rationale**: Azure Functions advances the Event Hub checkpoint after the invocation whether it threw or not, so a failed batch is lost, not retried. A marker turns a silent loss into a reported one. Reservoir records a 30-day silent function failure (`project_silent_function_failure_gap`), which is why the "zero `raw-recorder.rawTelemetryRecorder.recorded` for 30 minutes" alert is part of the plan, not a nice-to-have.

**Alternative considered**: Retry by re-enqueueing to a dead-letter queue. Rejected for the first release: it adds a queue, a second function, and ordering questions; the marker covers FR-018 and the alert covers operations.

## D-07 The endpoint and its envelope

**Decision**: `GET /v3/device/:deviceId/raw-telemetry?from=&to=&limit=&cursor=`. `:deviceId` is the friendly id, as in `/:deviceId/events`. Guards: `permissionsMiddleware('device.read')` and `deviceAuthorizationMiddleware`. Envelope and cursor follow hub-009 `contracts/pagination.md` (`data`, `pagination.nextCursor|hasMore|limit`; Base64URL cursor `{v,k,id,f}`), with `meta` added for this endpoint: `timezone`, `historyStartsAt`, `retentionDays`, `latestReceivedAt`, `gaps`. Errors follow hub-009 `contracts/errors.md` (RFC 9457 with `parameter`) where that helper exists in the API by implementation time; otherwise the existing `HttpError` with the same `parameter` name in the message, and a task to migrate when hub-009 lands.

**Rationale**: hub-009 is the governed direction for every collection endpoint; a new endpoint should not add a second dialect. The device events endpoint is the closest existing shape and the same middleware chain.

**Window rules**: default `to = now`, `from = to - 24h`; `to - from ≤ 7 d` else 400 on `to`; `from ≥ max(historyStartsAt, now - retentionDays)` else 400 on `from`; `limit` default 25, max 100.

## D-08 Payload fidelity

**Decision**: The recorder stores the body gzip on disk (D-04) and the API inflates it on read. The API returns `payloadText` as the inflated text (for Pulse 1.0, the `telemetry` object re-serialized from the parsed envelope, with the rest of the envelope in `envelope`). The web renders a formatted view by parsing and re-stringifying with two-space indent, and copies `payloadText` verbatim.

**Rationale**: FR-006 and FR-020 ask for the document the device sent. JavaScript object key order is insertion order except for integer-like keys, which engines sort first. Device payloads use named keys (`spc-1`, `logs`, `ph`), so parse-and-stringify is faithful in practice, and copying the stored text is faithful by construction. For Pulse 1.0 the envelope must be parsed to separate `telemetry` (FR-007); the API notes `payloadIsReserialized: true` on those rows so the UI can say so on hover.

**Alternative considered**: Return only a parsed object. Rejected: it loses the exact-text guarantee and cannot represent an unparsed message.

## D-09 The stale `telemetry-history-storage` service

**Decision**: Delete `apps/api/src/services/telemetry-history-storage/` and the `TELEMETRY_HISTORY_*` settings in the same backend PR that adds the new endpoint, after confirming no caller exists (research found none; `types.ts` hardcodes `eh-namespace-development-01/eh-development-01`, a dev path, and validates only a start date).

**Rationale**: It encodes the rejected idea (reading Capture output) and would mislead the next reader. Removing a setting from `settings.tf` and `required-settings.json` together avoids the undeclared-setting deploy failure.

## D-10 Time zone and display

**Decision**: The API returns `meta.timezone` from `tzLookup(building.latitude, building.longitude)` when the device's equipment has a building with coordinates (the same helper `parseLiveData.ts` and the VPM exports use), else `null`. The web shows received time in that zone with UTC beside it (FR-011); with `null` it shows UTC only and says why.

## D-11 Follow mode

**Decision**: React Query `refetchInterval: 60_000` on the first page while Follow is on; new rows prepend; the scroll anchor is preserved by keeping the first visible row's id and restoring its offset after render; an inactivity timer (30 minutes, mirroring `INACTIVITY_TIMEOUT_MS` in `useDeviceStream.ts` scaled to the spec) turns Follow off and shows the reason.

**Rationale**: FR-023 allows one reporting interval plus 30 seconds; the shortest Pulse 2.0 report interval is one minute in `report` mode batches, so a 60-second poll meets it. No socket is involved (spec Assumptions).

## D-12 Tests and local infrastructure

**Decision**: The new app gets its own compose stack, `apps/raw-recorder/tests/docker-compose.yml`, with a single `azurite` service (pinned by digest); it needs no database, Redis, or InfluxDB. The API's test stack gains the same `azurite` service for the read-path integration test. Recorder integration test: feed two fixtures (a gzip Pulse 2.0 report, a Pulse 1.0 envelope) through the exported handler with a fake `InvocationContext` carrying `systemPropertiesArray`, assert blob names, metadata, and content; then point the store at a closed port and assert a gap marker plus the failure metric. API integration test: seed blobs in Azurite, call the use case for a plain device and for a gateway child, assert ordering, paging, slicing, `meta.gaps`, and window refusals. Contract test: response shape against `contracts/raw-telemetry-api.md`.

**Known traps** (from `reservoir/repos/backend/nexus-integration-tests.md`): tests live in `integration-tests/` inside the function directory; run through `pnpm test:int`, never `./tests/start.sh` directly; call the exported handler so adapters are constructed.

## D-13 Who declares the Azure resources

**Decision**: The backend repository. The new app's Terraform, `apps/raw-recorder/terraform/`, declares the Function App itself (through the existing `terraform/modules/function-app` module) plus `raw_telemetry_storage.tf` (account `stgrawdata{env}{nn}`, container `raw-telemetry`, lifecycle policy) and `event_hub_consumer_group.tf` (consumer group `raw-recorder` on the ingestion hub). `apps/api/terraform/data.tf` reads the account with `data.azurerm_storage_account.raw_telemetry`. Both apps derive their storage settings from the resource in `derived_settings`, the way `BackendStorageConnectionString` and `EventHubConnection` are derived today. No Key Vault secret. The `infrastructure` repository is not affected. Settled with the feature owner on 2026-09-09; the Terraform moved from `apps/nexus` to the new app on 2026-09-10 (D-14).

**Evidence**:
- Per-app Terraform applies on every deploy (DEV-2350, `project_dev2350_app_config_as_code`), and `apps/nexus/terraform/settings.tf:147-172` already derives connection strings from `data.azurerm_storage_account.*` and `data.azurerm_eventhub_namespace_authorization_rule.*`.
- `spn-backend-terraform` holds Contributor on the dev, staging, and production services resource groups (`infrastructure/deployments/Subscriptions/Prod/prod/access_setup/backend_terraform_spn.tf:112-126`), which is enough to create a storage account, a container, a management policy, and a consumer group on the namespace in that group.
- `apps/signalwave/terraform/` is a second, smaller Function App declared the same way, and its `main.tf` calls `module "app"` from `terraform/modules/function-app`, which creates the `azurerm_linux_function_app`, its identity, and its settings. A new app copies that shape without the `import` block, because there is nothing to import.
- `apps/nexus/terraform/locals.tf` already names the namespace (`eventhub_namespace`), the plan (`asp-nodejs-*`), the host storage account, and the resource group per environment; the new app's `locals.tf` carries the same values with its own `site_name`.

**Rationale**: The owner's instruction was that the store belongs with the code that writes and reads it. The resources have no consumer outside the backend, the deploy identity already has the rights, and keeping them in the backend removes a cross-repo dependency and a Key Vault round trip from the critical path.

**Consequences**:
- The first deploy of `apps/raw-recorder` creates the Function App and the account. The API Terraform's data source fails until then, so the infrastructure PR merges and deploys first (D-14).
- Network rules on the new account follow the same baseline the API and Nexus use in staging and production. Dev stays open if the dev subnets are not VNet-integrated. Decided in the backend PR review.
- The stale Capture declaration in `infrastructure` is not this feature's to fix; it is recorded as an open item for the infrastructure owners (D-03).

## D-14 Where the recorder runs

**Decision**: In its own Function App, `func-raw-recorder-development-02`, `func-raw-recorder-staging-02`, `func-raw-recorder-production-01`, from a new backend app `apps/raw-recorder` (`@nclarity/raw-recorder`), on the existing shared plans `asp-nodejs-{env}`, with its own per-app Terraform, its own env schema, its own deploy workflow (`.github/workflows/deployRawRecorder.yml`), and no database. The infrastructure lands in its own PR before the recorder code, at the owner's direction. Decided with the feature owner on 2026-09-10.

**Evidence**:
- The Aug 10 2026 postmortem (Confluence `Web`, page 651165697): three missing app settings for one optional feature made `apps/nexus/env.mjs` throw at module load, the worker exited, and every function in `func-backend-production-01` stopped for 16 hours while the portal showed `Running`. Nothing alerted, because every alert read a metric the dead app had to emit.
- DEV-2523 "Split func-backend-production-01 into separate Function Apps by boundary" (Backlog, epic DEV-2521) frames the split as blast-radius containment complementary to DEV-2349 (optional feature settings) and DEV-2350 (config as code, done). It notes separate apps can share `asp-nodejs-production-01` at no extra plan cost, and that sharing a plan gives fault isolation, not CPU or memory isolation.
- `apps/signalwave` already runs as a separate Function App from the same repository with the same module, workflow, and settings shape, so the pattern exists and the deploy identity's federated credentials already cover the environments.

**Rationale**:
- FR-030 says keeping the raw copy must never delay, block, or fail telemetry processing. Inside Nexus that holds only by discipline: a missing `RawTelemetry*` setting would repeat the Aug 10 failure and stop ingestion. In its own app it holds by construction.
- The raw copy is the evidence for exactly the class of incident where Nexus is down. If the recorder shares the Nexus host, raw history has a gap whenever Ops most needs it.
- It is the smallest possible first slice of the split DEV-2523 asks for: one function, no database, no durable state, so it doubles as the rehearsal for the pattern.
- The cost is operational, not compute: one more app settings set, one workflow, one identity, one hostname.

**Alternatives considered**:
- *Inside `apps/nexus` with optional, self-disabling settings.* Rejected: it still shares fate with ingestion in both directions and adds a twentieth function to the app the business wants to split.
- *Inside `apps/signalwave`.* Rejected: it mixes the durable-orchestration domain with Event Hub capture, the opposite of the split's intent.
- *`apps/coldstorage`.* Not a candidate: a local-only migration tool with no deploy workflow and no Terraform.

**Consequences**:
- Backend work becomes three stacked PRs: infrastructure (app scaffold, Terraform, workflow, settings), recorder code, API endpoint. The first deploy of the infrastructure PR creates the Function App with no functions registered; that is the intended state until PR 2.
- The shared gzip and envelope detection the recorder needs from `parseEventHubMessage.ts` moves to a package both apps import (for example `packages/adapters/iothub` or a new `packages/telemetry-envelope`), because one app must not import from another app's source.
- The absence alert for the new app is the DEV-2346 pattern: a log search alert on `requests | where name =~ 'rawTelemetryRecorder' | where success == true` with count below 1 over 15 minutes, which fires when the app is dead, plus the metric alerts on `raw-recorder.rawTelemetryRecorder.recordFailed`.
- `.github/workflows/checks.yml` and `appInfraPlan.yml` discover apps by directory (`ls -d apps/*/terraform`, `pnpm test --recursive`), so the new app joins CI without a list to edit; the `nexus-integration-tests` job has a sibling for the new app's Azurite stack.
- DEV-2523's acceptance criterion "Terraform-defined in `infrastructure`" conflicts with the backend-owned pattern this feature follows. Flag it on the ticket; do not change course here.

## D-15 Dependency and runtime versions for the new app

**Decision**: `apps/raw-recorder` starts on the newest stable version of every direct dependency and on the newest Node LTS the Azure Functions Node stack runs in GA, instead of copying the pins from `apps/nexus` or `apps/signalwave`. As of 2026-09-10 that means Node 24 for `site_config.node_version` (`az functionapp list-runtimes --os linux` lists `Node|24` GA with no preview flag; Node 26 is not offered by the Functions stack and is not LTS until October 2026, so it is not a candidate), `@azure/functions` 4.16.2, `@azure/storage-blob` 12.33.0, `zod` 4.6.1, `applicationinsights` 3.16.0, `typescript` 7.0.2, `vitest` 5.0.0, `vite` 8.3.0, `@types/node` 24.x, `azure-functions-core-tools` 4.14.0, extension bundle `[4.*, 5.0.0)` in `host.json`. The implementer re-reads `npm view <pkg> version` and `az functionapp list-runtimes` when the task runs and pins whatever is current then; the numbers here are the floor. Direction from the feature owner on 2026-09-10: a new app is the chance to run on current versions, Node 24 or newer.

**Evidence**:
- Nexus and signalwave pin `@azure/functions` 4.11.0, `@azure/storage-blob` 12.26.0 / 12.28.0, `zod` 3.22.3, `applicationinsights` 2.3.5, `typescript` 5.3.3, `vitest` 3.0.5, `@types/node` 18.x, and run Node 18 or 20 in production. The root `package.json` says `node >= 18`; `checks.yml` already runs CI on Node 24.
- `@nclarity/functions` and `@nclarity/logger` pin `applicationinsights` 2.3.5 and `@azure/functions` 4.1.0. `applicationinsights` 3.x is the OpenTelemetry-based line; two lineages in one process double-instrument the host.
- `@nclarity/eslint-config` pins `eslint` 7.28.0, `@typescript-eslint/*` 6.17.0, `typescript` 5.3.3, `prettier` 2.8.3.

**Rationale**: The app is greenfield, has one function and no database, so it is the cheapest place to prove the current toolchain before anyone bumps the shared packages. Pinning it to 2023 versions would only add debt on day one.

**Consequences**:
- The recorder does not import `@nclarity/functions` or `@nclarity/logger`. It initialises `applicationinsights` 3.x itself in `main.ts` (`useAzureMonitor` or `setup().start()`, connection string from `APPLICATIONINSIGHTS_CONNECTION_STRING`, which the function-app module already sets) and tracks `raw-recorder.rawTelemetryRecorder.recorded`, `raw-recorder.rawTelemetryRecorder.duplicate`, `raw-recorder.rawTelemetryRecorder.recordFailed` through `defaultClient.trackMetric` / `trackEvent` with `properties`. Logging goes through `context.log` / `context.error`.
- The shared envelope package (D-14, T078) has zero runtime dependencies (pure functions over `Buffer` and parsed JSON) so it imposes no version on either consumer. Nexus keeps its own pins.
- `@nclarity/eslint-config` (eslint 7, typescript-eslint 6) may fail to parse TypeScript 7 syntax or `zod` 4 types. If it does, the recorder pins the newest `typescript` 5.x for the lint pass only and records the blocker in the PR body and on a follow-up ticket for the shared config; the shared config is not bumped in this feature because it touches every app.
- `@nclarity/crafter` builds with esbuild 0.16. If it cannot target the chosen Node version, the recorder's `build` script calls `esbuild` directly (latest, `--platform=node --target=node24 --format=esm --bundle`) instead of `crafter functions build`; the deploy workflow only needs `dist/` to exist.
- Terraform: `functions_extension_version = "~4"`, `site_config.node_version = "24"` in all three targets (no environment lags behind the others for this app). The app roots pin azurerm `~> 4.81`, which accepts `24`. `deployRawRecorder.yml` runs its build steps on Node 24 to match; the shared `functionApps.yml` still sets up Node 20 for the build, so the new workflow overrides `node-version` or passes it as an input if the reusable workflow accepts one.
- The API (`apps/api`) and web (`apps/operations`) keep their current versions; upgrading them is not this feature. The API's own `@azure/storage-blob` 12.26.0 stays unless a read-path fix needs a newer one.

## D-16 Own Application Insights component

**Decision**: The recorder app gets its own Application Insights component, `Insight-raw-recorder-{development-02|staging-02|production-01}`, workspace-based on the environment's existing Log Analytics workspace (`la-development-02`, `la-staging-02`, `la-production-01`, all in the services resource groups). Declared in `apps/raw-recorder/terraform/app_insights.tf` next to the app. Daily data cap 1 GB in production and 0.5 GB in development and staging, retention 90 days, sampling left to the SDK. `host.json` turns dependency tracking off; the handler logs once per batch, never per message. Direction from the feature owner on 2026-09-10.

**Evidence**:
- A component and a workspace have no fixed fee; billing is per GB ingested into the workspace (PerGB2018 on all three, no workspace cap set). A second component on the same workspace costs nothing extra.
- `Insight-production-01` ingested about 5.5 GB on 2026-09-09: Nexus traces 2.54 GB, web custom metrics 1.37 GB, Nexus requests 0.79 GB, Nexus dependencies 0.29 GB, API 0.37 GB. Roughly $380 to $450 a month at pay-as-you-go rates.
- The production namespace takes about 4.4 M messages a day; `databaseExporter` runs about 140 invocations a minute. A recorder that logged one trace per message and one dependency per blob upload would add 6 to 8 GB a day unsampled, more than Nexus itself. With the Functions default adaptive sampling it would add about 1.5 GB a day. Logging per batch with dependency tracking off and custom metrics only lands near 0.4 GB a day.
- The daily cap is set per component, not per workspace.

**Rationale**: A cap on the recorder's own component means a logging bug there can never starve Nexus of telemetry or run up the workspace bill, the same isolation that moved the recorder out of Nexus (D-14). Queries, alerts, and dashboards scope to one resource without a `cloud_RoleName` filter. It matches the direction of one component per domain app (DEV-2523).

**Alternatives considered**:
- *Share `Insight-{env}` with Nexus.* Rejected: no cap of its own, shared sampling settings, every query needs a role filter, a recorder logging bug would be Nexus's problem.
- *Own component on a new workspace.* Rejected: the free 5 GB a month is per billing account, so it saves nothing, and it breaks cross-app queries.

**Consequences**:
- `apps/raw-recorder/terraform/data.tf` reads `data.azurerm_log_analytics_workspace.this` instead of `data.azurerm_application_insights.this`; `main.tf` passes `azurerm_application_insights.this.connection_string` and `instrumentation_key` into `site_config`; `monitor_alerts.tf` scopes to the new component. `locals.tf` gains `log_analytics_workspace_name` per target and drops `app_insights_name`.
- The absence alert (D-14) stays a log search on the new component's `requests`, which is the one alert that fires when the app is dead.
- The operator finds the recorder in the portal under its own name. Reservoir records the name and the cap (T068).
- The API keeps reporting to `Insight-{env}`; `RawTelemetryHistoryRequested` lives there, not in the recorder's component.

## D-17 Identity-based access instead of connection strings

**Decision**: The recorder and the API reach the Event Hub and the raw store with their system-assigned managed identities and data-plane roles. No connection string and no account key for this feature exists in any app setting. Direction from the feature owner on 2026-09-10.

| Connection | Setting | Role, scope |
| --- | --- | --- |
| Recorder → Event Hub trigger | `EventHubConnection__fullyQualifiedNamespace = eh-namespace-{env}.servicebus.windows.net` (the Functions host resolves the identity itself) | `Azure Event Hubs Data Receiver` on the hub `eh-{env}` |
| Recorder → raw store | `RawTelemetryStorageAccountName`; `BlobServiceClient(https://{name}.blob.core.windows.net, new DefaultAzureCredential())` | `Storage Blob Data Contributor` on the container `raw-telemetry` |
| API → raw store | `RAW_TELEMETRY_ACCOUNT_NAME`; same client construction | `Storage Blob Data Reader` on the container `raw-telemetry` |

Unchanged for now: the Functions host storage (`AzureWebJobsStorage`, key set by the shared function-app module; moving it is a module change that touches Nexus and signalwave) and the App Insights connection string (an endpoint, not a secret).

**Evidence**:
- Both shared modules (`terraform/modules/function-app`, `terraform/modules/web-app`) already create a system-assigned identity and output `principal_id`; nothing consumes it today.
- The Functions Event Hubs extension supports identity-based connections through the `__fullyQualifiedNamespace` setting on extension bundle 3.x and later; the app uses `[4.*, 5.0.0)`.
- `spn-backend-terraform` holds Contributor on the three services resource groups (and no `azurerm_role_assignment` exists anywhere in the backend repository). Contributor cannot create role assignments, so the app Terraform cannot grant the roles until the deploy identity is allowed to.
- Azurite accepts Entra tokens only behind TLS with `--oauth basic`, which the integration stacks do not run.

**Rationale**: Nothing to rotate, nothing to leak through app settings, and nothing for Terraform to revert to a stale value (the 2026-08-24 outage was exactly that, a secret value drifting between the portal and state). Disabling shared-key access on the raw store becomes possible later. Cost is zero; the SDK caches tokens for about an hour.

**Alternatives considered**:
- *Keep connection strings derived from the resources.* Rejected by the owner: secret values in app settings, key rotation, and the drift class above.
- *User-assigned identity shared by both apps.* Rejected: one identity for two apps blurs the reader/writer split; system-assigned identities die with the app.
- *Role assignments in `infrastructure`.* Rejected: splits the recorder's definition across two repositories and reopens the DEV-2523 question about where app Terraform lives. Only the one-time grant to the deploy identity goes there.

**Consequences**:
- The `infrastructure` repository is affected after all, by one change: `spn-backend-terraform` gains the built-in **Role Based Access Control Administrator** role on `rg-nClarity-services-{development-02,staging-02,production-01}` with an ABAC condition that limits it to creating and deleting assignments of exactly three role definitions (`Azure Event Hubs Data Receiver` `a638d3c7-ab3a-418d-83e6-5f17a39d4fde`, `Storage Blob Data Contributor` `ba92f5b4-2d11-453d-a403-e96b0029c9fe`, `Storage Blob Data Reader` `2a2b9908-6ea1-4ae2-8e65-a410df84e7d1`). Declared in `deployments/Subscriptions/Prod/prod/access_setup/backend_terraform_spn.tf`, applied with `-target` (that root is not clean on `main`). This must be applied before PR 1 can apply in any environment.
- `apps/raw-recorder/terraform/rbac.tf` declares two `azurerm_role_assignment` resources for `module.app.principal_id`; `apps/api/terraform/rbac.tf` declares one for the API's identity, scoped to `data.azurerm_storage_container.raw_telemetry.id` (containers are declared with `storage_account_id`, so `id` is the Resource Manager id; `resource_manager_id` is deprecated in azurerm 4.x). The PR 1 dev plan adds eight resources: Function App, App Insights component, storage account, container, management policy, consumer group, two role assignments.
- `settings.tf` loses `data.azurerm_eventhub_namespace_authorization_rule.functions_app` and the two derived connection strings; the recorder's five settings become `EventHubConnection__fullyQualifiedNamespace` (literal), `RawTelemetryEventHubName`, `RawTelemetryEventHubConsumerGroup`, `RawTelemetryContainerName` (literals), `RawTelemetryStorageAccountName` (derived from the resource name). The API's settings become `RAW_TELEMETRY_ACCOUNT_NAME` (derived), `RAW_TELEMETRY_CONTAINER_NAME`, `RAW_TELEMETRY_RETENTION_DAYS`, `RAW_TELEMETRY_HISTORY_START_AT` (literals). No `secret_settings` in either app.
- Tests and local runs against Azurite keep the well-known key through one dev-only setting per app (`RawTelemetryStorageConnection` in the recorder, `RAW_TELEMETRY_STORAGE_CONNECTION` in the API). It is optional in the env schema, never listed in `required-settings.json`, and the client factory is the only place that reads it: when present, `BlobServiceClient.fromConnectionString`; otherwise the identity path. It cannot silently change production behaviour because the deploy never declares it.
- Local runs against the real dev hub and store use the developer's `az login` through `DefaultAzureCredential`; each developer needs `Azure Event Hubs Data Receiver` on `eh-development-02` and `Storage Blob Data Contributor` on `stgrawdatadevelopment02`. Grant to the engineering group once.
- Role assignments can take a few minutes to propagate; the first host start after the PR 1 apply may log authorisation errors and then recover. PR 2 and PR 3 land after that window.
- `shared_access_key_enabled = false` on `stgrawdata*` is a follow-up: the deploy identity manages the container through the ARM plane, but Terraform's `azurerm_storage_container` uses the data plane unless the provider is configured with `storage_use_azuread = true` and the deploy identity holds a data role. Recorded in Reservoir.

## Open items carried to tasks

- VNet integration for `func-raw-recorder-{env}`: none, settled 2026-09-10 by the second staging deploy. Creating a new app joined to `snet-funcapp-centralus` failed with `401 VirtualNetworkSubnetId is invalid. User does not have access to VNET`: `spn-backend-terraform` holds no role on `rg-nClarity-ai-resources`, and joining a subnet needs `Microsoft.Network/virtualNetworks/subnets/join/action`. Nexus keeps its integration only because its app already exists. The recorder reaches Event Hub, Blob Storage, and App Insights over public endpoints with identity auth and nothing private, so it does not need the VNet. If it ever does, grant the deploy identity Network Contributor on the two Functions subnets in `infrastructure` first.
- Network rules for `stgrawdata{env}{nn}`: none, settled 2026-09-10 by the first staging deploy. Every storage account in the estate is open (`defaultAction Allow`, no VNet rules, public access enabled) and the staging Functions subnet `snet-funcapp-centralus` has no service endpoints at all, so a VNet rule fails at create with `SubnetsHaveNoServiceEndpointsConfigured`. Access is protected by identity (D-17). Adding `Microsoft.Storage` service endpoints to the Functions subnets and locking the accounts down is an `infrastructure` follow-up (DEV-2410 family).
- `shared_access_key_enabled = false` on the raw store, and identity-based Functions host storage through the shared module, are follow-ups to D-17, recorded in Reservoir.
- Comment on DEV-2523 that `func-raw-recorder-*` is the first slice and that its Terraform lives in the backend repository, so the acceptance criterion about `infrastructure` needs amending.
- The stale `enabled = true` Capture block in `infrastructure` prod Terraform stores nothing today. Hand to the infrastructure owners; not part of this feature.
