# Data Model: Raw Device Data in Operations

**Feature**: hub-011-raw-device-data | **Date**: 2026-09-09 | **Decisions**: [research.md](./research.md) D-03 to D-08

No relational schema changes. Two stored entities live in Blob Storage; one response entity is assembled by the API. Existing entities are referenced, not changed.

## 1. Raw Message (stored)

One blob per inbound message. Immutable after write.

| Field | Where | Type | Rule |
| --- | --- | --- | --- |
| `name` | blob name | string | `raw/{deviceId}/{yyyy}/{MM}/{dd}/{HH}{mm}{ss}{SSS}-{partitionId}-{sequenceNumber}.json.gz`. UTC of `enqueuedTime`. The day is the listing unit. Unique by partition and sequence. |
| `content` | blob body | gzip bytes | The message body, gzip on disk. For Pulse 2.0 these are the received bytes untouched; for Pulse 1.0 the recorder gzips the IoT Central export envelope JSON. Inflated, the text is byte for byte what the device sent after transport decoding. |
| `enqueuedTime` | metadata | ISO 8601 UTC | From Event Hub `enqueuedTimeUtc`. This is "received time" everywhere in the feature. |
| `platform` | metadata | `iotHub` \| `iotCentral` | `iotHub` when `iothub-connection-device-id` is present; else `iotCentral`. Same enum as `eventHubSchema.platform`. |
| `deviceId` | metadata | string | Transport device id. For a gateway message this is the gateway's friendly id. |
| `deviceTs` | metadata | integer ms, optional | Device-stamped time: `telemetry.ts` (Pulse 1.0) or the smallest `logs[].ts` (Pulse 2.0). Absent when unparsed. |
| `deviceTsMax` | metadata | integer ms, optional | Largest `logs[].ts` in a Pulse 2.0 report. Equals `deviceTs` for Pulse 1.0. |
| `messageType` | metadata | `report` \| `live` \| `legacy` \| `unknown` | Pulse 2.0 `type`; `legacy` for an IoT Central envelope; `unknown` when unparsed. |
| `parseStatus` | metadata | `parsed` \| `unparsed` | Whether the body parsed as JSON. Unparsed bodies are still stored (FR-009, FR-029). |
| `sizeBytes` | metadata | integer | Inflated size. |
| `contentEncoding` | metadata | `gzip` \| `identity` | What the transport delivered. The blob itself is always gzip. |
| `partitionId`, `sequenceNumber` | metadata | string, integer | From the trigger metadata. Used for uniqueness and for gap reconciliation. |

**Validation**: metadata read back by the API is parsed with a Zod schema; a blob whose metadata fails validation is still listed, with `parseStatus: 'unparsed'` and the fields it lacks set to `null`, and a warning is logged.

**Lifecycle**: created by the recorder; deleted by the storage lifecycle rule 30 days after creation. Never updated.

## 2. Capture Gap (stored)

Written by the recorder when a batch could not be stored.

| Field | Type | Rule |
| --- | --- | --- |
| `name` | string | `gaps/{yyyy}/{MM}/{dd}/{partitionId}-{startMs}-{endMs}.json` |
| `start`, `end` | ISO 8601 UTC | Smallest and largest `enqueuedTime` in the failed batch. |
| `partitionId` | string | The partition the batch came from. |
| `count` | integer | Messages in the batch. |
| `reason` | string | Error class and message, no payload content. |

A gap is global, not per device: a failed batch holds many devices. The API overlays gaps on every device's window. Same 30-day lifecycle.

## 3. Raw History Page (API response, assembled)

Returned by `GET /v3/device/:deviceId/raw-telemetry`. Full shape in [`contracts/raw-telemetry-api.md`](./contracts/raw-telemetry-api.md).

### 3.1 Row

| Field | Type | Source |
| --- | --- | --- |
| `id` | string | Blob name without the `raw/` prefix; opaque to clients; used in the cursor. |
| `receivedAt` | ISO 8601 UTC | `enqueuedTime` |
| `deviceTimestamp` | ISO 8601 UTC \| null | `deviceTs` |
| `deviceTimestampEnd` | ISO 8601 UTC \| null | `deviceTsMax` when it differs |
| `platform` | `iotHub` \| `iotCentral` | metadata |
| `messageType` | enum | metadata |
| `source` | `device` \| `gateway` | `gateway` when the requested device is a child and the row came from its gateway's blobs |
| `gatewayDeviceId` | string \| null | The gateway's friendly id when `source = gateway` |
| `sliceKey` | string \| null | The child's `meta.gatewayInternalId` used to select keys |
| `parseStatus` | enum | metadata |
| `sizeBytes` | integer | metadata |
| `payloadText` | string | Exact stored text for `source = device` and `platform = iotHub`; the `telemetry` object re-serialized for `iotCentral`; the selected keys re-serialized for `source = gateway` |
| `payloadIsReserialized` | boolean | `true` whenever `payloadText` is not the stored bytes verbatim (iotCentral split, gateway slice) |
| `envelope` | object \| null | For `iotCentral`: the export envelope minus `telemetry` (`applicationId`, `templateId`, `enqueuedTime`, `messageSource`, `schema`, `component`, `enrichments`) |
| `flags` | string[] | e.g. `unparsed`, `live-type-seen`, `metadata-incomplete` |

### 3.2 Meta

| Field | Type | Rule |
| --- | --- | --- |
| `timezone` | IANA string \| null | From the device's building coordinates. |
| `historyStartsAt` | ISO 8601 UTC | `max(RAW_TELEMETRY_HISTORY_START_AT, now - retentionDays)` |
| `retentionDays` | integer | 30 |
| `latestReceivedAt` | ISO 8601 UTC \| null | Newest message for the device outside the window, when the window is empty; else null. |
| `gaps` | Capture Gap[] | Gaps intersecting the requested window, clipped to it. |
| `window` | `{ from, to }` | The window actually applied after defaults and clamps. |

### 3.3 Cursor

Base64URL of `{ v: 1, k: receivedAt, id, f }` per hub-009 `pagination.md`. `f` is a hash of `deviceId`, `from`, `to`. Sort is `receivedAt DESC, id DESC`. The keyset boundary is "names lexicographically before the cursor's name within the same hour, then earlier hours".

## 4. Existing entities referenced

- **Device** (Prisma): `deviceId` (friendly id, the transport id), `id` (UUID), `isGateway`, `gatewayId`, `meta.gatewayInternalId`, `equipment.building.latitude/longitude`. Read only.
- **Gateway**: a Device with `isGateway = true`. Children are Devices whose `gatewayId` points at it. Read only.

## 5. State

Raw Message: `written → expired (deleted by lifecycle)`. Capture Gap: same. No other transitions. The recorder never overwrites; a duplicate name (same partition and sequence) is a replay and is kept as-is with `ifNoneMatch: '*'` so the first copy wins and the duplicate is counted as a metric, not an error.
