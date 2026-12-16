# Contract: Raw Message Store

**Feature**: hub-011-raw-device-data
**Satisfies**: FR-029, FR-030, FR-031, FR-032, FR-033, SC-010, SC-011
**Decisions**: [`../research.md`](../research.md) D-01, D-03, D-04, D-06, D-13, D-14, D-15, D-17

This is the contract between the recorder (writer, Function App `func-raw-recorder-{env}` from `apps/raw-recorder`) and the API (reader). Both live in `backend`, but they deploy separately and the store outlives either deploy, so the layout is fixed here.

## 1. Account and container

| Item | Value |
| --- | --- |
| Account | One per environment, declared in `apps/raw-recorder/terraform/raw_telemetry_storage.tf` and created by the recorder app's deploy. Standard, LRS, hot, no hierarchical namespace. Names: `stgrawdatadevelopment02`, `stgrawdatastaging02`, `stgrawdataproduction01`, following the existing `stg{purpose}{env}{nn}` pattern in `locals.tf`. |
| Container | `raw-telemetry` |
| Lifecycle rule | Delete base blobs 30 days after creation for prefixes `raw/` and `gaps/`. Declared in the same file. |
| Consumer group | `raw-recorder` on the ingestion hub, declared in `apps/raw-recorder/terraform/event_hub_consumer_group.tf` against the namespace `local.target.eventhub_namespace`. |
| Writer access | Recorder app's system-assigned identity (research D-17): `Storage Blob Data Contributor` on the `raw-telemetry` container and `Azure Event Hubs Data Receiver` on the ingestion hub, both declared in `apps/raw-recorder/terraform/rbac.tf`. Settings: `RawTelemetryStorageAccountName` (derived from the resource), `EventHubConnection__fullyQualifiedNamespace` and `RawTelemetryEventHubName` (literals). No connection string, no key, no Key Vault secret. |
| Reader access | API's system-assigned identity: `Storage Blob Data Reader` on the `raw-telemetry` container, declared in `apps/api/terraform/rbac.tf` against `data.azurerm_storage_container.raw_telemetry`. Setting: `RAW_TELEMETRY_ACCOUNT_NAME` (derived). No key, no Key Vault secret. |
| Local and test access | Azurite only, through one optional dev-only setting per app (`RawTelemetryStorageConnection`, `RAW_TELEMETRY_STORAGE_CONNECTION`) that the client factory alone reads and that no deploy declares. |
| Container name setting | Both apps: `RawTelemetryContainerName` / `RAW_TELEMETRY_CONTAINER_NAME` = `raw-telemetry` (literal). |

The backend deploy identity holds Contributor on each environment's services resource group, which is enough to create the Function App, the account, the container, the lifecycle policy, and the consumer group. Creating the role assignments needs one more grant, Role Based Access Control Administrator limited to the three data roles above, made once in the `infrastructure` repository (research D-17). The recorder runs in its own Function App so that a Nexus outage never interrupts capture and a recorder fault never touches ingestion (research D-14).

## 2. Blob names

```
raw/{deviceId}/{yyyy}/{MM}/{dd}/{HH}{mm}{ss}{SSS}-{partitionId}-{sequenceNumber}.json.gz
gaps/{yyyy}/{MM}/{dd}/{partitionId}-{startMs}-{endMs}.json
```

- All date parts are UTC from the Event Hub `enqueuedTimeUtc` system property. This is "received time" everywhere in the feature.
- `deviceId` is the transport id: `iothub-connection-device-id` for IoT Hub, `deviceId` from the envelope for IoT Central. For a gateway it is the gateway's id. It is written as received, no case change.
- The day is the listing unit. A device reporting once a minute produces 1,440 blobs a day, which is one listing page (the service returns up to 5,000 names per call).
- `{HH}{mm}{ss}{SSS}` is zero-padded, so names sort chronologically within a day and a listing can be reversed in memory to give newest first.
- `partitionId` and `sequenceNumber` come from the trigger metadata (`partitionContext.partitionId`, `sequenceNumberArray[i]`). Together with the timestamp they make the name unique and make a replay idempotent.
- Names stay human-readable in the portal and in Storage Explorer. No hash prefix and no reversed timestamp: the device id at the front already spreads writes across ranges, and one device writes at most once a minute.

## 3. Body encoding

The body is gzip on disk, always.

| Inbound | Stored bytes | Blob headers |
| --- | --- | --- |
| Pulse 2.0 (IoT Hub), gzip on the wire | The received bytes, untouched | `Content-Type: application/json`, `Content-Encoding: gzip` |
| Pulse 1.0 (IoT Central envelope), plain JSON | Gzip of the received text | same |
| Anything that is not JSON | Gzip of the received bytes | same, `parsestatus=unparsed` |

The recorder still inflates the body in memory to extract metadata (§4). It never rewrites the JSON. The API inflates on read and returns the text as-is (FR-006, FR-020). Storage falls by roughly 5 to 10x compared with storing decompressed text.

## 4. Write rules (recorder)

1. Detect gzip by magic bytes `0x1f 0x8b`. If present, keep the bytes for upload and inflate a copy with `gunzipSync` for metadata. Otherwise treat the bytes as UTF-8 text and `gzipSync` them for upload.
2. Attempt `JSON.parse` on the text. On success set `parseStatus = parsed` and extract `deviceTs`, `deviceTsMax`, `messageType`. On failure set `parseStatus = unparsed`, `messageType = unknown`, and store the body anyway.
3. Upload with `uploadData(bytes, { blobHTTPHeaders: { blobContentType: 'application/json', blobContentEncoding: 'gzip' }, metadata, conditions: { ifNoneMatch: '*' } })`. A `412` means the name exists (replay); count `raw-recorder.rawTelemetryRecorder.duplicate` and continue.
4. Upload concurrency is bounded (16 in flight per invocation). Per-blob failures use the SDK retry policy (3 tries, exponential).
5. If any blob in the batch still fails, write one gap marker for the batch (§5) and track `raw-recorder.rawTelemetryRecorder.recordFailed` with `properties: { partitionId, count, reason }`. Never throw out of the handler for a storage failure; a throw does not retry the batch, it only hides the loss.
6. Track `raw-recorder.rawTelemetryRecorder.recorded` (count) on every invocation, including zero, so the "no records for 30 minutes" alert has a signal.
7. Never log payload content. Log device id, size, name, and timings only.

## 5. Gap marker body

```json
{
  "start": "2026-09-09T14:00:03.120Z",
  "end": "2026-09-09T14:00:59.870Z",
  "partitionId": "1",
  "count": 137,
  "reason": "RestError: ECONNRESET"
}
```

Gap markers are small and plain JSON, not gzip.

## 6. Read rules (API)

1. Resolve the requested friendly id to a Device. If `gatewayId` is set, resolve the gateway and list under the gateway's `deviceId`; otherwise list under the device's own id.
2. For the window `[from, to)`, enumerate UTC day prefixes from the newest day to the oldest (at most 8 for a 7-day window). For each day, `listBlobsFlat({ prefix: 'raw/{deviceId}/{yyyy}/{MM}/{dd}/', includeMetadata: true })`, keep names whose time segment falls inside the window, sort descending, and take rows until the page is full. Stop at the first day that fills the page. The cursor records the last name taken; resuming re-lists that day and skips names at or after the cursor.
3. Fetch page bodies in parallel (bounded at 25) with `downloadToBuffer`, then `gunzipSync`.
4. Build rows from metadata plus body (see [`raw-telemetry-api.md`](./raw-telemetry-api.md)). For gateway children, select top-level keys of `telemetry` (IoT Central) or of the parsed body (IoT Hub) whose key contains `meta.gatewayInternalId`; re-serialize; set `source = gateway`.
5. List `gaps/` for the same day prefixes; clip to the window; return in `meta.gaps`.
6. When the window returns no rows, find `latestReceivedAt` by walking `raw/{deviceId}/` with a hierarchy listing (year → month → day, newest first) until one day has a blob; take its newest name.
7. `historyStartsAt = max(RAW_TELEMETRY_HISTORY_START_AT, now - 30 d)`. Refuse `from` before it.

## 7. Metadata keys

Azure blob metadata keys are case-insensitive and returned lower-cased. The API reads them through a Zod schema with lower-case keys:

`enqueuedtime`, `platform`, `deviceid`, `devicets`, `devicetsmax`, `messagetype`, `parsestatus`, `sizebytes`, `contentencoding`, `partitionid`, `sequencenumber`.

Values are strings. Numbers are parsed with `z.coerce.number()`. `sizebytes` is the inflated size. `contentencoding` records what the transport delivered (`gzip` or `identity`), not how the blob is stored, which is always gzip.

## 8. Fixtures for tests

Three fixtures live beside the recorder tests and are reused by the API tests:

- `fixtures/pulse2-report.json.gz`: a `type: 'report'` body with 3 logs, gzip-compressed, plus the matching `systemPropertiesArray` entry.
- `fixtures/pulse1-envelope.json`: an IoT Central export envelope with `templateId` and a flat `telemetry` object.
- `fixtures/gateway-envelope.json`: an IoT Central envelope for a gateway with keys for two `gatewayInternalId` values.
