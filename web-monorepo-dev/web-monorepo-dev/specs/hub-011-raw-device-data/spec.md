# Feature Specification: Raw Device Data in Operations

**Feature Branch**: `specs/hub-011-raw-device-data`
**Created**: 2026-09-09
**Status**: Draft
**Jira**: [DEV-2153](https://nclarity.atlassian.net/browse/DEV-2153) (Story) under [DEV-1735](https://nclarity.atlassian.net/browse/DEV-1735) (Epic: Pulse 2.0 | Operations tooling)
**Input**: Requests from the Ops team. Show the raw data as it comes in from the devices. Show it in the same device details view, in another modal that displays the history for that device, in a similar fashion to IoT Central.

## Affected Repositories

| Repository | Role in this feature | Changed here? |
| --- | --- | --- |
| `backend` | Owns the raw message store: keeping a copy of every inbound message before any transformation, the retention rule, the per-device history contract, the time filtering, the paging, and the guard that keeps both the write and the read off the telemetry hot path. Most of the work is here. | **Yes, substantial** |
| `web-monorepo` | The Operations app draws the Raw Data modal on the device details page. It renders what the backend returns. It does not interpret the payload. | **Yes** |
| `infrastructure` | Not affected. The backend repository declares the store, its 30-day expiry, and the independent read position on the ingestion stream in its own per-app Terraform, which applies on every deploy. Settled by the plan on 2026-09-09. | No |
| `reservoir` | Records what "raw" means for each device generation, where the raw copy lives, how long it is kept, and the per-device history contract, so later work does not rediscover them. Constitution IV requires this. | **Yes** |
| `mobile-app`, `mobile-app-v3` | Not affected. This is an Operations tool. | No |

## Scope Note

**The platform does not store what a device sends. It stores what it computed from it.** Every inbound message is decoded, renamed into the platform's field names, run through a chain of transformations (outdoor air substitution, current transformer scaling, voltage overrides, erroneous data removal, derived states, calculations), and then written to the time-series store. The Telemetry History panel and the Live Terminal stream both show the result of that chain. Nothing in Operations shows the input.

Ops needs the input. When a device reports a value that looks wrong, the first question is always the same: did the device send that, or did we make it? Today the answer for a Pulse 1.0 device comes from the IoT Central portal, which keeps a raw data tab per device. Pulse 2.0 devices connect through IoT Hub, which has no such tab. For those devices there is no answer without an engineer and a storage account. This feature closes that gap for both generations, inside Operations, next to the other device tools.

**What "raw" means in this spec.** Raw is the message as the platform received it at the cloud boundary, after transport decoding and before anything else. Decompression counts as transport decoding. Renaming a field, converting a unit, deriving a value, substituting a reading, or removing a reading does not. For a Pulse 1.0 device, raw is the telemetry object the device published, as carried inside the IoT Central export envelope. For a Pulse 2.0 device, raw is the report the device published: its type, its metadata block, and its list of log entries. The two generations look different. The view shows each one as it is.

**There is no archive to read.** The platform does not keep inbound messages anywhere after it has processed them. An earlier draft of this spec assumed a production message archive existed and could be read. It does not, and even if it did, the ingestion transport is not a place to read history from. This feature therefore has two halves: the platform starts keeping a copy of every inbound message as it arrives, before any transformation, and Operations reads that copy per device. History begins on the day the feature ships. Nothing from before that day is recoverable, and the view says so.

## Clarifications

### Session 2026-09-09

- Q: Does a production archive of inbound messages exist that the feature can read? → A: No. Assume no archival of raw data exists anywhere. Even if the ingestion transport retained messages, the feature must not read history from it. The platform must keep its own raw copy from release day on.
- Q: How long are raw copies kept? → A: 30 days, the same window Ops already uses for Telemetry History. Older copies are removed. See **FR-031** and **FR-014**.
- Q: Which devices and messages get a raw copy? → A: Every device, but only its regular telemetry reports. The one-per-second live stream a Pulse 2.0 unit sends during a Live Terminal session is not kept. It reaches the platform through a different consumer, and folding it in would complicate the capture for data the Live Terminal already shows. See **FR-029** and **FR-032**.
- Q: For a device attached to a gateway, does the view show the whole gateway message or only that device's slice? → A: Both. The platform keeps the whole gateway message as received. On an attached device's page the view shows only that device's slice of it, labeled as extracted from the named gateway's message. On the gateway's own page the view shows the whole message. Selecting a slice is the one extraction this view performs; it changes no value inside the slice. See **FR-010** and **FR-033**.
- Q: Is Follow (User Story 3) part of the first release? → A: Yes. The first release ships User Stories 1, 2, and 3 together. Follow keeps its P3 priority for build order only, not for release scope. See **FR-023**.
- Q: Does the `infrastructure` repository create what the raw copy needs? → A: No. The backend repository owns its own Azure resources through per-app Terraform that applies on every deploy, and its deploy identity already holds Contributor on each environment's services resource group. The dedicated store, its 30-day expiry, and the independent read position on the ingestion stream are all declared there. `infrastructure` is not affected. Settled during planning on 2026-09-09.

### Session 2026-09-10

- Q: How do the raw copy service and the API prove who they are to the message stream and the raw store? → A: With the identity Azure gives each service, granted only the access it needs (the raw copy service reads the stream and writes the store; the API reads the store). No connection string or account key for this feature is stored anywhere. See **FR-028** and **FR-030**.
- Q: Does the raw copy run inside the same service that processes telemetry? → A: No. It runs as its own service with its own configuration and its own deployment, so a failure that stops telemetry processing does not stop the raw copy, and a fault in the raw copy cannot stop telemetry processing. This follows the Aug 10 2026 incident, where one misconfigured feature stopped every function in the shared service for 16 hours, and the business direction to split that service by domain (DEV-2523). See **FR-030** and **FR-026**. The infrastructure for the new service lands before its code.

### Session 2026-09-11

- Q: How does the engineer pick a time window? → A: They do not pick one. The modal follows the IoT Central "Raw data" table the team already uses: it opens on the 20 newest messages and loads older ones as the engineer scrolls, in steps of at most 7 days, until the day raw history began or the retention limit. There are no window presets and no date controls. Jumping to an earlier point in time is still possible from the empty state, and a link to such a view carries that point. See **FR-012**, **FR-013**, **FR-015**, **FR-016**, **FR-021**.
- Q: How is the device's generation shown? → A: As the device type the device record already carries (for example `U800`), in the modal header. The list does not name Pulse 1.0, Pulse 2.0, IoT Central, or IoT Hub. See **FR-005**.
- Q: How is the open modal addressed? → A: By its own page address, `/devices/{deviceId}/raw`, so the browser back button closes it and a shared link opens it over the device page. The address is not a query flag on the device page. See **FR-021**.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See exactly what a device sent, for a chosen time window (Priority: P1)

An Ops engineer investigating a device opens its details page in Operations, opens Raw Data, and sees the 20 newest messages that device sent, in a table laid out like the IoT Central "Raw data" tab they already know. Each message shows when the cloud received it, the time the device stamped on it, the firmware version, the MAC address, the sequence number, the power reading, the size, and the full payload exactly as the device sent it. The header names the device type. The engineer scrolls down and older messages keep loading until raw history runs out.

**Why this priority**: This is the request. Without it, the rest of the feature has nothing to show.

**Independent Test**: Open Raw Data for one Pulse 1.0 device and one Pulse 2.0 device that both reported in the last hour. Compare the newest message in the modal against the message the device published (the IoT Central raw data tab for the Pulse 1.0 unit, the device console or firmware test log for the Pulse 2.0 unit). The payloads match field for field and value for value.

**Acceptance Scenarios**:

1. **Given** a device that reported recently, **When** the engineer opens Raw Data, **Then** the modal lists that device's 20 newest messages, newest first, and the newest one appears within 5 seconds.
2. **Given** a Pulse 2.0 device, **When** a message is shown, **Then** the payload keeps the device's own structure and field names, with no renaming, no unit conversion, no derived values, and no readings removed or replaced.
3. **Given** a Pulse 1.0 device, **When** a message is shown, **Then** the payload is the telemetry object the device published, with the export envelope fields shown separately as message metadata, not merged into the payload.
4. **Given** a message whose device timestamp differs from the received time, **When** it is shown, **Then** both times are visible and the difference is easy to read.
5. **Given** a device with more than 20 messages, **When** the engineer scrolls to the bottom of the list, **Then** older messages load and append in order, and the list keeps loading on scroll until raw history runs out.
6. **Given** a device that sent nothing in the last 24 hours, **When** the list loads, **Then** the modal says so and shows the time of the newest message it does have, with a way to jump to it.
7. **Given** a device that has never reported since raw history began, **When** the engineer opens Raw Data, **Then** the modal says no raw messages exist for the device and states the date raw history began.
8. **Given** the engineer has scrolled back to the day raw history began, **When** the last page loads, **Then** the modal states that date and stops loading.

---

### User Story 2 - Inspect one message closely and take it with you (Priority: P2)

The engineer finds the message they care about, expands it, reads it formatted, copies it, and shares a link to the exact device and window so a colleague sees the same thing.

**Why this priority**: The raw payload is the evidence in a device investigation. It has to be readable in place, and it has to travel to a ticket, a chat, or a colleague without retyping.

**Independent Test**: Expand one Pulse 2.0 message, copy it, and paste it into a text editor. The pasted text parses as the same document the device sent, with the same key order and the same numeric values. Open the shared link in a second browser session; the same device and window load.

**Acceptance Scenarios**:

1. **Given** a message in the list, **When** the engineer expands it, **Then** the payload is shown formatted for reading, with key order and numeric values unchanged.
2. **Given** an expanded message, **When** the engineer copies it, **Then** the clipboard holds the payload as text, and that text is the same document the device sent.
3. **Given** a device and a selected window, **When** the engineer copies the page link, **Then** opening that link restores the same device, the same window, and the Raw Data modal open.
4. **Given** a message the platform could not parse as a document, **When** it is shown, **Then** it appears as text with a clear flag that says it could not be parsed, and it is still copyable.

---

### User Story 3 - Follow a device while it reports (Priority: P3)

The engineer is on a call with a technician on a roof. They keep Raw Data open and turn on Follow. New messages appear at the top of the list as the device sends them, without a manual refresh.

**Why this priority**: Useful during commissioning and live troubleshooting, but the history view already answers most questions, so it is built after Stories 1 and 2. It still ships in the first release; the priority orders the build, not the release.

**Independent Test**: Open Raw Data for a Pulse 2.0 device that reports every minute, turn on Follow, and wait three minutes. Three new messages appear at the top, in order, with no duplicates, and the list stops growing when Follow is turned off.

**Acceptance Scenarios**:

1. **Given** Follow is on, **When** the device sends a new message, **Then** it appears at the top of the list within one reporting interval plus 30 seconds.
2. **Given** Follow is on, **When** the engineer scrolls down to read older messages, **Then** new arrivals do not move the message under the cursor.
3. **Given** Follow is on and the modal has been idle for 30 minutes, **When** the timer expires, **Then** Follow turns off and says why, so an abandoned tab does not keep polling.

---

### Edge Cases

- The device reports through a gateway. The message the cloud received carries the gateway's identity and holds readings for several attached devices. The attached device's page shows only its slice, labeled as extracted from the named gateway's message. The gateway's page shows the whole message.
- A gateway message holds a slice for a device the platform does not know. That slice is visible on the gateway's page inside the whole message. No attached device page exists for it, so nothing is lost and nothing is invented.
- The window straddles a firmware upgrade that moved the unit from the Pulse 1.0 platform to the Pulse 2.0 platform. Both message shapes appear, each labeled with its source, and neither is reshaped to look like the other.
- A Live Terminal session is open on the device while the engineer looks at raw history. The one-per-second live stream does not appear in the list. Only the device's regular reports do, at their normal interval.
- The device sends a burst of regular reports, such as a backlog flushed after a reconnect. The list pages, and the page size keeps the modal responsive.
- The same message appears twice, because upstream replayed it. Both copies are shown. Raw means raw.
- The message body is not a document the platform can parse. It is shown as text and flagged, not dropped.
- The window includes a period where the raw copy was not being kept, because the capture side was down while telemetry processing continued. Where the platform can tell the difference, the modal says raw history is missing for that period, rather than saying the device was silent.
- The window reaches back before the day raw history began. The modal states that date and shows nothing older. It does not pretend the device was silent.
- The raw copy cannot be written for a message, because the store is unavailable. Telemetry processing continues unaffected. The gap is recorded so the modal can report it later.
- The engineer selects a window longer than the platform allows in one request. The modal says what the limit is and offers the nearest allowed window.
- The device has no equipment profile. Raw Data still works, because raw data does not depend on a profile.
- The device was deleted and recreated with the same identity. The view shows all messages carrying that identity in the window.
- The engineer lacks Operations access. The device details page is already unreachable, so Raw Data is too.

## Requirements *(mandatory)*

### Functional Requirements

**Placement and access**

- **FR-001**: The device details page in Operations MUST offer a Raw Data entry in the same header group as Recent Events, Live Terminal, and Actions. It opens a modal over the page.
- **FR-002**: Raw Data MUST be available for every device generation and every device type that sends telemetry. It MUST NOT be gated on the Pulse 2.0 capability the Live Terminal uses.
- **FR-003**: Raw Data MUST require the same authenticated Operations session as the rest of the device details page, and no more. Anyone who can open the device can open its raw data.
- **FR-004**: Raw Data MUST be read-only. It MUST NOT offer any action that changes the device, the raw copy, or the platform's stored telemetry.

**Keeping the raw copy**

- **FR-029**: From release day on, the platform MUST keep a copy of every regular telemetry report for every device, exactly as received after transport decoding, before any renaming, mapping, or transformation. This includes reports the pipeline later rejects or cannot parse.
- **FR-032**: The live stream a Pulse 2.0 device sends during a Live Terminal session MUST NOT be kept as raw history. The modal MUST say, in its empty state and in its help text, that live-stream messages are not part of raw history and that the Live Terminal shows them.
- **FR-030**: Keeping the raw copy MUST NOT delay, block, or fail telemetry processing. If the raw copy cannot be written, the message MUST still be processed as today, and the failure MUST be recorded so the gap can be reported (FR-018) and watched (FR-027).
- **FR-031**: Raw copies MUST be kept for 30 days from receipt and removed after that. The period is a single platform setting, the same in every environment, and the modal MUST state the resulting earliest date it can show.

**What each message shows**

- **FR-005**: Each message MUST show the time the cloud received it, the time the device stamped on it where the payload carries one, the message type, the firmware version, the MAC address, the sequence number, the power reading, and the size where the payload carries them, and the payload. The modal header MUST show the device type from the device record (for example `U800`). Nothing in the list names the generation or the ingestion platform.
- **FR-006**: The payload MUST be the message as received after transport decoding, and nothing else. The platform MUST NOT rename fields, convert units, add derived values, substitute readings, remove readings, or reorder keys before showing it. The only exception is the gateway slice in FR-010, which selects a part of the message and changes nothing inside it.
- **FR-007**: For a Pulse 1.0 message, the payload shown MUST be the device's telemetry object. The export envelope fields around it MUST be shown as message metadata, not merged into the payload.
- **FR-008**: For a Pulse 2.0 message, the payload shown MUST be the full report the device published, including its type, its metadata block, and every log entry in it.
- **FR-009**: A message the platform cannot parse as a document MUST still be listed, shown as text, and flagged as unparsed.
- **FR-010**: On an attached device's page, a message received through a gateway MUST show only that device's slice of the payload. The slice MUST be labeled as extracted from a gateway message and MUST name the gateway. Every value inside the slice MUST be exactly as received; selecting the slice is the only change allowed.
- **FR-033**: On the gateway's own device page, Raw Data MUST show the whole gateway message as received, with no slice applied. The raw copy kept under FR-029 MUST be the whole message, so both views read from one record.
- **FR-011**: Times MUST be shown in the building's local time where the device has a building, with the UTC value available on the same row.

**Time window and paging**

- **FR-012**: The modal MUST open on the 20 newest messages the device has, read from the last 24 hours ending now.
- **FR-013**: There are no window presets and no date controls. The engineer reaches older messages by scrolling. The only way to move the view to an earlier point in time is the jump the empty state offers (FR-017), and a "Back to latest" action MUST return the view to the newest messages.
- **FR-014**: The allowed lookback MUST be 30 days, the retention period in FR-031, bounded by the day raw history began. The modal MUST state which of the two ended the list when the engineer reaches it.
- **FR-015**: One request MUST span at most 7 days. When the engineer scrolls past the messages of one span, the modal MUST continue into the next 7 days back on its own, without asking.
- **FR-016**: Messages MUST be listed newest first and MUST page. Reaching the bottom of the list MUST load the next page, with a "load older" action as an alternative, until raw history runs out, and the modal MUST say when it has.
- **FR-017**: When the last 24 hours hold no messages, the modal MUST say so and MUST show the time of the newest message the device has, if any, with a way to jump to it. When the device has no raw messages at all, it MUST say that and state the date raw history began.
- **FR-018**: Where the platform can distinguish a period where the raw copy was not kept (FR-030) from a period where the device was silent, the modal MUST say which one it is.

**Reading, copying, sharing**

- **FR-019**: The engineer MUST be able to expand any message to read the payload formatted, with key order and numeric values preserved.
- **FR-020**: The engineer MUST be able to copy a payload as text. The copied text MUST parse back to the same document.
- **FR-021**: The open modal MUST have its own page address, `/devices/{deviceId}/raw`, so a copied link restores the same view over the device page and the browser back button closes it. When the view was moved to an earlier point in time (FR-013), the address MUST carry that point.

**Refresh and follow**

- **FR-022**: The engineer MUST be able to refresh the list on demand.
- **FR-023**: The engineer MUST be able to turn on Follow. While Follow is on, new messages MUST appear at the top within one reporting interval plus 30 seconds, without moving the message the engineer is reading.
- **FR-024**: Follow MUST turn itself off after 30 minutes without interaction and MUST say why.

**Platform integrity**

- **FR-025**: Reading raw history MUST NOT add work to the telemetry ingestion path. Telemetry throughput and latency MUST be unchanged while raw history is being read, including under concurrent use.
- **FR-026**: The feature MUST work in dev, staging, and production. Each environment MUST keep its own raw copy so the feature can be verified there.
- **FR-027**: Each raw history request MUST be recorded in the platform's operational telemetry with the device, the window, the elapsed time, and the number of messages returned. Each failure to keep a raw copy MUST be recorded too. Both are needed to watch cost and completeness.
- **FR-028**: The feature MUST add no new stored secret to any repository. Access to the raw copy MUST use the platform's existing identity and secret handling.

### Key Entities

- **Raw Message**: One message as the cloud received it. Holds the received time, the device-stamped time where present, the device identity as the transport reported it, the source generation and platform (kept in the record, not shown in the list), the payload, a parse status, and the size. It is immutable.
- **Raw History Window**: One request for one device's messages. Holds the device, the start, the end, and a position for loading older pages. The modal chains windows backwards in 7-day steps as the engineer scrolls.
- **Device**: The existing device record. Supplies the identity to search for, the building whose time zone is used for display, and the gateway relationship where one exists.
- **Gateway**: The existing gateway record. A message received under a gateway identity carries readings for the devices attached to it. The gateway's page shows such a message whole; each attached device's page shows its own slice.
- **Raw Message Store**: The platform's own copy of every inbound message, kept per environment from release day on, for the retention period. Written once per message at ingestion, read per device by the modal, never edited. Its start date, its retention, and any gaps are facts the modal reports.
- **Capture Gap**: A period in which raw copies were not kept while telemetry processing continued. Holds the start, the end where known, and the reason. Exists so the modal can tell "we did not keep it" from "the device did not send it".

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For a device that reported in the last hour, the newest message is visible within 5 seconds of opening Raw Data, at the 95th percentile, in every environment.
- **SC-002**: A full 24-hour window for one device finishes loading within 30 seconds at the 95th percentile.
- **SC-003**: In a sample of 100 messages, 50 from each generation, the payload shown matches the message the device published, field for field and value for value, in 100 percent of cases. Pulse 1.0 samples are checked against the IoT Central raw data tab. Pulse 2.0 samples are checked against the device console or firmware test log.
- **SC-004**: The rate of telemetry points written per minute does not change measurably while 10 engineers read raw history at the same time. Measured against the trailing hour before the test.
- **SC-005**: Every acceptance scenario in this spec passes in staging before the feature reaches production.
- **SC-006**: An Ops user with no Azure portal access answers "what did this device send at this time" for a Pulse 2.0 device in under 2 minutes, from opening Operations to reading the payload. Today this takes an engineer and is measured in hours.
- **SC-007**: Within one quarter of release, at least 80 percent of raw data lookups for Pulse 1.0 devices happen in Operations rather than in the IoT Central portal. Measured by the request telemetry in FR-027 against a short survey of the Ops team.
- **SC-008**: The change set adds zero new stored secrets and zero new external services. Verified by review.
- **SC-009**: Both device generations are served with one view and one contract. Verified by opening Raw Data on one unit of each generation and on one retyped unit whose window straddles the upgrade.
- **SC-010**: Raw history is complete. For any device and any one-hour window after release, the number of raw messages shown is at least the number of telemetry records the platform wrote for that device in the same hour, in 100 percent of a 50-device sample, unless a capture gap is reported for that hour.
- **SC-011**: Keeping the raw copy costs the pipeline nothing visible. Telemetry processing latency from receipt to stored point does not change measurably after release, compared with the trailing week before it.

## Assumptions

- Raw means the message after transport decoding only. Decompression is transport. Everything the platform does after that is transformation, and none of it appears in this view.
- No archive of inbound messages exists in any environment, and none is to be read from the ingestion transport. Raw history starts empty on release day and fills from there. No backfill is attempted.
- The raw copy is written at ingestion, alongside processing, and never on the read path. The plan places it in a dedicated store per environment with a 30-day expiry, declared and applied from the backend repository's own per-app Terraform.
- The 24-hour default and the 7-day maximum span are user interface policy, set to keep each request bounded. The 30-day lookback is set by the retention period, not by the interface, and matches the 30-day policy the Telemetry History panel already applies, so Ops sees one horizon in both tools.
- All Operations users are internal staff. No role inside Operations is excluded from Raw Data.
- Live, message-by-message streaming remains the job of the Live Terminal, which is Pulse 2.0 only. Its one-per-second stream is not kept as raw history, because it reaches the platform through a different consumer than the regular reports. Follow in this feature is a periodic refresh of the newest regular reports, works for both generations, and is not a live socket.
- A device without an equipment profile still has raw data. Raw data does not depend on any device configuration.
- A gateway message is kept whole and shown whole on the gateway's page. On an attached device's page only that device's slice is shown. Picking the slice is a selection, not a transformation: nothing inside it is renamed, converted, or derived.
- The page address carrying the modal state follows the pattern the device details page already uses for its other modals. Where it does not yet have one, this feature sets it.
- No Reservoir entry documents a per-device raw data view or a raw message store today. The closest documented facts are the pipeline stages that transform the data. The Reservoir entry for this feature is new, not an update.

## Dependencies

- The telemetry ingestion path, which is where the raw copy must be taken. The copy has to be made before the first transformation and off the critical path of processing.
- A store for the raw copy in each environment, with write access for ingestion and read access for the API, declared in the backend repository's per-app Terraform and created by the deploy that ships the recorder.
- The device details page in Operations, its header action group, and its existing modal pattern.
- The date and time range controls the Telemetry History panel already uses.
- The device record, the building time zone, and the gateway relationship.
- A security review before merge, because this feature adds a new data-access pattern: ingestion writes to a store it did not write to before, and the API reads from it. Constitution II requires the review.

## Out of Scope

- Changing any transformation, or what the pipeline writes as telemetry. The raw copy is an addition beside the pipeline, not a change to it.
- Recovering any message from before release day. There is no archive, and the ingestion transport is not to be read as one.
- Editing, replaying, or deleting messages.
- A raw view of the live socket stream, and keeping that stream as history. The Live Terminal owns live streaming and stays Pulse 2.0 only.
- Showing raw and transformed values side by side for the same message. It is a natural follow-up and needs its own spec.
- Highlighting payload fields the platform does not map. Also a follow-up.
- Downloading or exporting a window of raw messages as a file.
- Alerting on anything seen in raw data.
- The Dashboard app and both mobile apps.

## Open Questions

All questions raised while drafting were answered on 2026-09-09 and are recorded under Clarifications. The store for the raw copy and who declares it were settled in [plan.md](./plan.md) and [research.md](./research.md) (D-03, D-13) the same day; the backend repository owns both, and `infrastructure` is not affected.

## Related Artifacts

- Jira: [DEV-2153](https://nclarity.atlassian.net/browse/DEV-2153), reported by the Ops team, under epic [DEV-1735](https://nclarity.atlassian.net/browse/DEV-1735).
- Evidence for the Scope Note, verified in code on 2026-09-09:
  - The pipeline stores transformed telemetry only: `reservoir/knowledge/nexus/telemetry-pipeline.md` (source: backend#991, backend#1009, nClarityAI/backend#172); the write happens after the transformation chain in `backend/apps/nexus/functions/databaseExporter/lib/exporterContext/ExporterContext.ts`.
  - The live stream is transformed too: `reservoir/knowledge/nexus/live-vs-nexus-telemetry-transformations.md` (source: nClarityAI/backend#15).
  - No usable archive: the production Terraform still declares message capture (`infrastructure/deployments/Subscriptions/Prod/prod/application/event_hub_services.tf`), but the feature owner confirmed on 2026-09-09 that it no longer stores data, and that the ingestion transport is not to be read as history in any case. `backend/apps/api/src/services/telemetry-history-storage/` is a stale remnant of that earlier idea and is not a dependency. Both facts belong in the Reservoir entry.
  - The device details page and its header actions: `web-monorepo/apps/operations/src/app/(authorized)/devices/[deviceId]/_core/components/DeviceHeader.tsx`; Live Terminal gating: `reservoir/knowledge/architecture/live-terminal-and-pulse2-connectivity.md`.
  - The 30-day Telemetry History window is UI policy: `reservoir/knowledge/nexus/telemetry-ui-time-selection.md` (source: nClarity/web-monorepo#1558).
