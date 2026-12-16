# Contract: Raw Telemetry History Endpoint

**Feature**: hub-011-raw-device-data
**Satisfies**: FR-003 to FR-018, FR-025, FR-027, FR-028, SC-001, SC-002, SC-003
**Decisions**: [`../research.md`](../research.md) D-05, D-07, D-08, D-10
**Inherits**: hub-009 [`pagination.md`](../../hub-009-mobile-api-rework/contracts/pagination.md) and [`errors.md`](../../hub-009-mobile-api-rework/contracts/errors.md)

## 1. Request

```
GET /v3/device/:deviceId/raw-telemetry?from=&to=&limit=&cursor=
```

| Part | Type | Rule |
| --- | --- | --- |
| `:deviceId` | path | Friendly device id (`PXXXXX`, `TXXXXX`, `GWXXXXX`, `AOXXXXX`), validated with `deviceIdSchemaValidation`. Not the UUID. |
| `from` | ISO 8601 | Optional. Default `to - 24h`. Must be ≥ `meta.historyStartsAt`. |
| `to` | ISO 8601 | Optional. Default now. Must be > `from` and `to - from ≤ 7 days`. |
| `limit` | integer | Default 25, max 100. Oversized values are reduced and reported per hub-009. |
| `cursor` | string | Opaque, from a previous response. Fingerprint covers `deviceId`, `from`, `to`. |

Guards: `permissionsMiddleware('device.read')`, `deviceAuthorizationMiddleware`. Same chain as `GET /:deviceId/events`.

## 2. Response `200`

```jsonc
{
  "status": "OK",
  "data": [
    {
      "id": "P12345/2026/09/09/14/003512-1-88213",
      "receivedAt": "2026-09-09T14:00:35.120Z",
      "deviceTimestamp": "2026-09-09T13:58:00.000Z",
      "deviceTimestampEnd": "2026-09-09T14:00:00.000Z",
      "platform": "iotHub",
      "messageType": "report",
      "source": "device",
      "gatewayDeviceId": null,
      "sliceKey": null,
      "parseStatus": "parsed",
      "sizeBytes": 11842,
      "payloadText": "{\"type\":\"report\",\"metadata\":{...},\"logs\":[...]}",
      "payloadIsReserialized": false,
      "envelope": null,
      "flags": []
    }
  ],
  "pagination": {
    "nextCursor": "eyJ2IjoxLCJrIjoiMjAyNi0wOS0wOVQxNDowMDozNS4xMjBaIiwiaWQiOiIuLi4iLCJmIjoiYTNmOSJ9",
    "hasMore": true,
    "limit": 25
  },
  "meta": {
    "timezone": "America/Chicago",
    "historyStartsAt": "2026-08-10T00:00:00.000Z",
    "retentionDays": 30,
    "latestReceivedAt": null,
    "window": { "from": "2026-09-08T14:00:35.000Z", "to": "2026-09-09T14:00:35.000Z" },
    "gaps": [
      { "start": "2026-09-09T02:10:00.000Z", "end": "2026-09-09T02:11:00.000Z", "reason": "storage-unavailable" }
    ]
  }
}
```

Field rules are in [`../data-model.md`](../data-model.md) §3. Two points bear repeating:

- `payloadText` is text, never a parsed object. The client parses it for display and copies it as-is (FR-019, FR-020).
- For a Pulse 1.0 device, `payloadText` is the envelope's `telemetry` object and `envelope` holds the rest (FR-007). For a gateway child, `payloadText` holds only the keys containing `sliceKey` and `source` is `gateway` (FR-010). Both set `payloadIsReserialized: true`.

Ordering is `receivedAt` descending, then `id` descending. A page never contains more than `limit` rows.

## 3. Empty windows

`data` is `[]`, `pagination.hasMore` is `false`, and `meta.latestReceivedAt` carries the newest message outside the window when one exists in retention, else `null` (FR-017). `meta.historyStartsAt` is always present so the client can state when history began.

## 4. Refusals

RFC 9457 body with `parameter`, per hub-009 `errors.md`, when that helper is present; otherwise `HttpError(message, 'DeviceEntity', status)` with the parameter named first in the message.

| Case | Status | `parameter` | `detail` |
| --- | --- | --- | --- |
| Invalid device id | 400 | `deviceId` | `deviceId: invalid format` |
| Device not found or not authorized | 404 | `deviceId` | as `deviceAuthorizationMiddleware` returns today |
| `to - from` > 7 days | 400 | `to` | `to: the window may span at most 7 days; nearest allowed from is …` |
| `from` < `historyStartsAt` | 400 | `from` | `from: raw history begins at …` |
| `from` ≥ `to` | 400 | `from` | `from: must be before to` |
| Bad cursor (undecodable, wrong version, fingerprint mismatch) | 400 | `cursor` | per hub-009 §3.3 |
| Store unavailable | 503 | — | `raw history is temporarily unavailable`; logged as transient |

## 5. Telemetry (FR-027)

On every request, one App Insights custom event `RawTelemetryHistoryRequested` with `properties`:

| Property | Type |
| --- | --- |
| `deviceId` | friendly id |
| `source` | `device` \| `gateway` |
| `windowHours` | number |
| `limit` | number |
| `rowCount` | number |
| `elapsedMs` | number |
| `listCalls`, `getCalls` | number |
| `gapCount` | number |
| `outcome` | `ok` \| `empty` \| `refused` \| `error` |

Use `properties`, not `contextObjects` (App Insights discards the latter). The request also flows through the existing `api-request` event from `morgan.ts`.

## 6. Performance budget

- First page of the default 24-hour window: ≤ 2 s p95 server-side (SC-001 leaves the rest for network and render).
- A page costs at most `hours listed` list calls plus `limit` GETs, all bounded and parallel.

## 7. Client types (web)

`DeviceService.listRawTelemetry(deviceFriendlyId, { from, to, limit, cursor })` returns `RawTelemetryPage` typed locally in `apps/operations/.../devices/_core/services/client.ts`, as `ListDeviceEventsResponseData` is today. No `@nclarityai/contracts` bump is required for this feature.
